"""Name -> generator + manifest metadata for every environment asset."""
import importlib


def _try(mod):
    try:
        return importlib.import_module(mod)
    except ImportError as e:
        if mod in str(e):
            return None
        raise


def collect():
    cards = {}
    textures = {}
    for modname in ("trees", "plants", "props", "far", "textures"):
        m = _try(modname)
        if m is None:
            continue
        for name, meta in getattr(m, "CARDS", {}).items():
            cards[name] = meta
        for name, meta in getattr(m, "TEXTURES", {}).items():
            textures[name] = meta
    return cards, textures
