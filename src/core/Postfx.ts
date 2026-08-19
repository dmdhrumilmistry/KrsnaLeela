import type { Camera, Scene } from 'three';
import { PostProcessing, type Node, type WebGPURenderer } from 'three/webgpu';
import {
  float,
  mix,
  mrt,
  output,
  pass,
  screenSize,
  screenUV,
  transformedNormalView,
  uniform,
  vec2,
  vec3,
  vec4,
} from 'three/tsl';
import { ao } from 'three/addons/tsl/display/GTAONode.js';
import { bloom } from 'three/addons/tsl/display/BloomNode.js';
import { dof } from 'three/addons/tsl/display/DepthOfFieldNode.js';
import { smaa } from 'three/addons/tsl/display/SMAANode.js';
import { fxaa } from 'three/addons/tsl/display/FXAANode.js';
import type { QualitySettings } from './Quality';

/**
 * The post chain.
 *
 * Order is not arbitrary. Ambient occlusion multiplies the lit result before
 * anything bright is added, so contact shadows darken surfaces rather than the
 * glow sitting on top of them. Bloom is added after that, from the same
 * pre-blur image. Depth of field comes next because it needs a finished colour
 * buffer and the view-space depth. Antialiasing is last, because running it
 * before a blur wastes it.
 *
 * The whole graph is TSL, so it compiles on both backends from one definition,
 * and each stage is gated on the quality tier -- the WebGL2 fallback exists for
 * machines that could not provide a WebGPU adapter, and giving those the full
 * stack is how you turn a working game into a slideshow.
 */
export class Postfx {
  private processing: PostProcessing | null = null;
  private readonly renderer: WebGPURenderer;
  private readonly quality: QualitySettings;

  /** Live handles, so gameplay can push the camera around dramatically. */
  /**
   * Line colour, and how opaque the lines are drawn.
   *
   * Near-black on purpose. This value is written before tone mapping and the
   * output transfer function, both of which lift dark values hard -- authored at
   * the ink colour you actually want, the lines come out mid-grey.
   */
  private readonly inkColour = uniform(vec3(0.012, 0.012, 0.018));
  private readonly inkStrength = uniform(float(0.92));
  private readonly focusDistance = uniform(float(14));
  private readonly bokehScale = uniform(float(0.9));

  constructor(renderer: WebGPURenderer, quality: QualitySettings) {
    this.renderer = renderer;
    this.quality = quality;
  }

  /** True when anything is actually being composited. */
  get enabled(): boolean {
    return this.processing !== null;
  }

  /**
   * Rebuilds the graph for a scene. Called on every scene change, because the
   * pass node is bound to a specific scene and camera.
   */
  setScene(scene: Scene, camera: Camera): void {
    try {
      this.build(scene, camera);
    } catch (err) {
      // A post chain that will not build must never cost us the whole image.
      // Shader compilation is the least portable thing here: a graph that
      // compiles on one driver can fail on another, and the failure mode without
      // this was a black screen with no explanation.
      this.processing = null;
      const reason = err instanceof Error ? err.message : String(err);
      console.error(
        `[KrsnaLeela] post-processing unavailable (${reason}); `
        + 'rendering without it. Try ?ink=0 or ?quality=low if this persists.',
      );
      const diag = window.__krsnaLeela;
      if (diag) diag.lastError = `postfx: ${reason}`;
    }
  }

  private build(scene: Scene, camera: Camera): void {
    const q = this.quality;

    if (!q.ink && !q.ambientOcclusion && !q.bloom && !q.depthOfField && q.antialias === 'none') {
      this.processing = null;
      return;
    }

    const scenePass = pass(scene, camera);

    // A normal buffer alongside colour. Both the ink pass and GTAO need real
    // view-space normals -- deriving them from depth alone gives haloes on every
    // edge and misses creases between surfaces at the same distance.
    if (q.ink || q.ambientOcclusion) {
      scenePass.setMRT(mrt({ output, normal: transformedNormalView }));
    }

    // Colour maths stage: everything here is vec4 arithmetic on the lit image.
    let colour: Node<'vec4'> = scenePass.getTextureNode('output');

    if (q.ambientOcclusion) {
      const depth = scenePass.getTextureNode('depth');
      const normals = scenePass.getTextureNode('normal');
      const occlusion = ao(depth, normals, camera);
      // `.r`, not the whole texture: GTAO writes occlusion into the red channel
      // and leaves green and blue at zero, so multiplying RGBA by it directly
      // zeroes two thirds of the image and renders the entire frame red.
      colour = colour.mul(occlusion.getTextureNode().r);
    }

    if (q.ink) colour = this.inkOutlines(colour, scenePass, q);

    if (q.bloom) {
      // Kept slight. This look wants clean flat fills, so bloom is only here to
      // give lamps and fire a little heat, not to haze the frame.
      colour = colour.add(bloom(colour, 0.18, 0.5, 0.94));
    }

    // Terminal stage: these addons each return their own node subclass and
    // nothing downstream does arithmetic on them, so the chain only has to
    // satisfy what PostProcessing accepts as an output.
    let composed: Node = colour;

    if (q.depthOfField) {
      composed = dof(
        colour,
        scenePass.getViewZNode(),
        this.focusDistance,
        float(0.14),
        this.bokehScale,
      );
    }

    if (q.antialias === 'smaa') composed = smaa(composed);
    else if (q.antialias === 'fxaa') composed = fxaa(composed);

    this.processing = new PostProcessing(this.renderer, composed);
  }

  /**
   * Ink outlines, from a Sobel-style difference of depth and view normals.
   *
   * Two signals, because neither alone is enough. Depth differences catch
   * silhouettes -- where an object ends and something further away begins -- but
   * are blind to a crease between two faces at the same distance. Normal
   * differences catch exactly those creases and folds, but see nothing where two
   * parallel surfaces overlap. Taking the strongest of the two per pixel draws
   * both the outline and the interior line work, which is what the reference art
   * has and what a silhouette-only method conspicuously lacks.
   *
   * The depth term is normalised by the centre depth, so a line reads at the
   * same weight close up and far away instead of thinning out with distance.
   */
  private inkOutlines(
    colour: Node<'vec4'>,
    scenePass: ReturnType<typeof pass>,
    q: QualitySettings,
  ): Node<'vec4'> {
    const depthTex = scenePass.getTextureNode('depth');
    const normalTex = scenePass.getTextureNode('normal');

    const texel = vec2(1, 1).div(screenSize).mul(float(q.inkThickness));
    const at = (ox: number, oy: number) => screenUV.add(vec2(ox, oy).mul(texel));

    const dC = depthTex.sample(at(0, 0)).r;

    // Annotated, not inferred: `float(0)` narrows to a const node, and the
    // accumulated expressions below are plain float nodes.
    // A Roberts cross: two opposed diagonal pairs, four taps rather than the five
    // an axis-aligned cross needs, and diagonals catch thin near-vertical features
    // that an up/down/left/right cross steps straight over.
    let normalEdge: Node<'float'> = float(0);
    let depthEdge: Node<'float'> = float(0);
    for (const [[ax, ay], [bx, by]] of [
      [[-1, -1], [1, 1]],
      [[1, -1], [-1, 1]],
    ] as const) {
      const na = normalTex.sample(at(ax, ay)).xyz;
      const nb = normalTex.sample(at(bx, by)).xyz;
      const diff = na.sub(nb).abs();
      normalEdge = normalEdge.add(diff.x.add(diff.y).add(diff.z));
      depthEdge = depthEdge.add(
        depthTex.sample(at(ax, ay)).r.sub(depthTex.sample(at(bx, by)).r).abs(),
      );
    }

    const relativeDepth = depthEdge.div(dC.add(float(0.0002)));
    const edge = normalEdge.mul(0.5).add(relativeDepth.mul(9)).clamp(0, 1);

    // A hard step, not a smooth ramp: an anti-aliased outline reads as a smudge,
    // and SMAA later softens the stair-stepping without softening the weight.
    const line = edge.smoothstep(0.34, 0.46);

    // Fade the lines back with distance. A line is a fixed number of pixels wide
    // whatever it is drawn around, so anything small on screen ends up more
    // outline than fill -- which is how distant cattle turned into black blobs.
    // Inked art does the same thing deliberately: heavy contour up close, lighter
    // work in the distance.
    const viewDepth = scenePass.getViewZNode().abs();
    // Starts falling off close and goes most of the way to nothing. A small,
    // internally-busy shape -- a cow has four legs, a head and horns -- packs
    // enough edges into twenty pixels that a gentler curve still filled it in
    // solid, so this errs towards losing distant line work rather than blobs.
    const nearness = float(1).sub(viewDepth.smoothstep(16, 55)).mul(0.92).add(0.08);

    return mix(colour, vec4(this.inkColour, colour.a), line.mul(this.inkStrength).mul(nearness));
  }

  /** Where the lens is focused, in world units from the camera. */
  setFocus(distance: number, bokeh = 0.9): void {
    this.focusDistance.value = Math.max(0.5, distance);
    this.bokehScale.value = bokeh;
  }

  /** Renders through the chain, or straight to screen if there is no chain. */
  render(scene: Scene, camera: Camera): void {
    if (this.processing) this.processing.render();
    else this.renderer.render(scene, camera);
  }

  dispose(): void {
    this.processing?.dispose();
    this.processing = null;
  }
}
