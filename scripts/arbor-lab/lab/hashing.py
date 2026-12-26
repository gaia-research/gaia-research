"""sha256 of files and deterministic sha256 of directories."""
import hashlib
import os
import stat
from pathlib import Path

IGNORED_DIRS = {"__pycache__", ".DS_Store"}
IGNORED_SUFFIXES = (".pyc",)


def sha256File(path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as fh:
        for chunk in iter(lambda: fh.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def sha256Bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def listFiles(root):
    """Sorted relative posix paths of every file (symlinks counted as files) under root."""
    root = Path(root)
    out = []
    for dirpath, dirnames, filenames in os.walk(root, followlinks=False):
        dirnames[:] = sorted(d for d in dirnames if d not in IGNORED_DIRS)
        for name in filenames:
            if name in IGNORED_DIRS or name.endswith(IGNORED_SUFFIXES):
                continue
            out.append(Path(dirpath, name).relative_to(root).as_posix())
    return sorted(out)


def fileDigest(path) -> str:
    """Digest of one file; a symlink hashes its target string, an executable bit is part of the digest."""
    p = Path(path)
    if p.is_symlink():
        return sha256Bytes(b"symlink:" + os.readlink(p).encode())
    mode = "x" if p.stat().st_mode & stat.S_IXUSR else "-"
    return sha256Bytes(mode.encode() + b":" + sha256File(p).encode())


def perFileHashes(root) -> dict:
    root = Path(root)
    return {rel: sha256File(root / rel) if not (root / rel).is_symlink() else fileDigest(root / rel)
            for rel in listFiles(root)}


def sha256Dir(root) -> str:
    """Hash over sorted relative paths and file bytes (plus executable bit). Empty directories do not count."""
    root = Path(root)
    h = hashlib.sha256()
    for rel in listFiles(root):
        h.update(rel.encode("utf-8"))
        h.update(b"\0")
        h.update(fileDigest(root / rel).encode())
        h.update(b"\0")
    return h.hexdigest()


def sha256Path(path):
    """File or directory hash; None when the path does not exist."""
    p = Path(path)
    if not p.exists() and not p.is_symlink():
        return None
    return sha256Dir(p) if p.is_dir() else sha256File(p)


def treeV1(root) -> str:
    """claude-zero-bench `tree-v1` hash (packages/claude-zero-bench/src/hash.ts), used in arm specs for skill
    directories and workspace seeds: every entry, nothing ignored, in bytewise-sorted POSIX relative path order;
    a regular file contributes "F\\0<rel>\\0<x|->\\0<sha256>\\n" (x = any exec bit), a symlink "L\\0<rel>\\0<target>\\n".
    Sockets, FIFOs and devices raise."""
    root = Path(root)
    entries = []
    for dirpath, dirnames, filenames in os.walk(root, followlinks=False):
        for name in list(dirnames):
            p = Path(dirpath, name)
            if p.is_symlink():
                entries.append(p)
                dirnames.remove(name)
        for name in filenames:
            entries.append(Path(dirpath, name))
    h = hashlib.sha256()
    for p in sorted(entries, key=lambda x: x.relative_to(root).as_posix().encode("utf-8")):
        rel = p.relative_to(root).as_posix()
        st = os.lstat(p)
        if stat.S_ISLNK(st.st_mode):
            h.update(f"L\0{rel}\0{os.readlink(p)}\n".encode("utf-8"))
        elif stat.S_ISREG(st.st_mode):
            h.update(f"F\0{rel}\0{'x' if st.st_mode & 0o111 else '-'}\0{sha256File(p)}\n".encode("utf-8"))
        else:
            raise ValueError(f"tree-v1: unsupported file type at {p}")
    return h.hexdigest()
