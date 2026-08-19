import type { BufferGeometry } from 'three';
import { Mesh } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

/**
 * The baked geometry library.
 *
 * `tools/bake-assets.ts` generates every reusable mesh once at build time,
 * bakes occlusion into vertex colours, and writes one Draco + meshopt compressed
 * glTF. This loads it and hands out geometries by name.
 *
 * The point is that geometry which never changes should not be rebuilt on every
 * boot. Before this, a humanoid body was lofted, skinned and had its vertex
 * normals recomputed once per character *instance* -- so the Vrindavan hub did
 * that thirty times before the first frame.
 *
 * Names follow `category.subject.detail`, where detail is `high` or `low`:
 *
 *   body.child.high   body.adult.low   body.gopi.high
 *   canopy.high       tuft.low         rock.medium
 *
 * Runtime generation is kept as a fallback rather than deleted. If the library
 * fails to load -- a stale deploy, a missing decoder, an offline cache -- the
 * game still runs, just with a slower first frame. Losing the whole cast because
 * one file 404'd would be a bad trade.
 */
export type DetailLevel = 'high' | 'low';

/**
 * Normalises an asset name for lookup.
 *
 * Names survive the round trip through glTF only approximately. three's
 * GLTFLoader rewrites node names on import because dots and brackets are
 * reserved in animation property paths -- and it *removes* the separators rather
 * than substituting them, so a mesh baked as `body.child.low` comes back as
 * `bodychildlow`.
 *
 * This cost two wrong guesses before it was measured: first that the names
 * matched, then that dots became underscores. Both times the lookup missed
 * silently and every character quietly fell back to generating its own geometry
 * while the library sat loaded and unused -- which is exactly the kind of failure
 * that looks like success until you count.
 *
 * Stripping every separator from both sides is immune to whichever convention the
 * loader picks. The readable dotted names stay in the baker.
 */
function key(name: string): string {
  return name.replace(/[\s._[\]-]/g, '').toLowerCase();
}

class Library {
  private geometries = new Map<string, BufferGeometry>();
  private loading: Promise<void> | null = null;
  private failed: string | null = null;

  /** True once the library is available and non-empty. */
  get ready(): boolean {
    return this.geometries.size > 0;
  }

  /** Why the load failed, if it did. Null while it has not been attempted. */
  get error(): string | null {
    return this.failed;
  }

  get size(): number {
    return this.geometries.size;
  }

  /**
   * Loads the library. Safe to call repeatedly -- the work happens once.
   *
   * Never rejects: a failure is recorded and callers fall back to generating
   * geometry themselves.
   */
  load(url?: string, dracoPath?: string): Promise<void> {
    // Resolved against the configured base, so the game works when hosted from a
    // sub-path rather than only from a domain root.
    const base = import.meta.env.BASE_URL ?? '/';
    const join = (path: string): string => `${base.replace(/\/?$/, '/')}${path}`;
    this.loading ??= this.doLoad(
      url ?? join('assets/library.glb'),
      dracoPath ?? join('draco/'),
    );
    return this.loading;
  }

  private async doLoad(url: string, dracoPath: string): Promise<void> {
    try {
      // Bounded, because boot waits on this. A decoder that stalls rather than
      // failing would otherwise hold the loading screen for ever, which looks
      // exactly like the game being broken.
      const timeout = new Promise<never>((_, reject) => {
        setTimeout(() => reject(new Error('timed out after 12s')), 12_000);
      });
      const draco = new DRACOLoader().setDecoderPath(dracoPath);
      const loader = new GLTFLoader()
        .setDRACOLoader(draco)
        .setMeshoptDecoder(MeshoptDecoder);

      const gltf = await Promise.race([loader.loadAsync(url), timeout]);

      // World matrices must be current before geometry is detached from its node.
      gltf.scene.updateMatrixWorld(true);

      gltf.scene.traverse((object) => {
        if (!(object instanceof Mesh)) return;
        // Named on the node by the baker; fall back to the mesh's own name.
        const name = object.name || object.geometry.name;
        if (!name) return;

        // Fold the node transform into the geometry.
        //
        // meshopt quantises vertex positions into a compact integer range and
        // compensates with a scale and offset on the *node*. Lifting the geometry
        // out and discarding that transform therefore returns meshes at an
        // arbitrary quantisation scale -- which is exactly what happened: ground
        // tufts came back the size of boulders and the player came back tiny.
        //
        // Baking the matrix in keeps the compression and restores the authored
        // dimensions. The geometry is cloned first because two nodes may point at
        // one geometry, and applying a transform in place would corrupt the other.
        const geometry = (object.geometry as BufferGeometry).clone();
        geometry.applyMatrix4(object.matrixWorld);

        // Recompute normals rather than trusting the decoded ones.
        //
        // Both compressors quantise normals to a low bit depth, which is fine on
        // hard-edged geometry and destructive on smooth curvature: the decoded
        // normals on a sphere come back stepped, and the ink pass then finds an
        // edge at every step and draws the tree as a faceted lump. Recomputing
        // costs one pass over thirteen meshes at boot and restores exactly the
        // smooth normal field the geometry was authored with.
        //
        // Transforming the geometry above would require this anyway -- a matrix
        // with non-uniform scale does not preserve normals.
        geometry.computeVertexNormals();

        this.geometries.set(key(name), geometry);
      });

      draco.dispose();

      if (this.geometries.size === 0) {
        this.failed = 'library loaded but contained no named meshes';
      }
    } catch (err) {
      this.failed = err instanceof Error ? err.message : String(err);
      console.warn(
        `[KrsnaLeela] baked geometry library unavailable (${this.failed}); `
        + 'falling back to generating geometry at runtime.',
      );
    }
  }

  /** A baked geometry, or null if it is not in the library. */
  get(name: string): BufferGeometry | null {
    return this.geometries.get(key(name)) ?? null;
  }

  /**
   * A baked geometry at the requested detail, falling back to the other level
   * rather than to nothing -- a low-detail body is a far better outcome than a
   * missing character.
   */
  detail(base: string, level: DetailLevel): BufferGeometry | null {
    return this.get(`${base}.${level}`)
      ?? this.get(`${base}.${level === 'high' ? 'low' : 'high'}`);
  }

  /** Frees every baked geometry. Called at teardown. */
  dispose(): void {
    for (const g of this.geometries.values()) g.dispose();
    this.geometries.clear();
    this.loading = null;
  }
}

export const Assets = new Library();
