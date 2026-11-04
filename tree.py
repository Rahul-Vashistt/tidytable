import sys
from pathlib import Path

EXCLUDED_DIRS = {
    ".git",
    ".venv",
    "venv",
    "__pycache__",
    "node_modules",
    ".next",
    "dist",
    "build",
    ".pytest_cache",
    ".mypy_cache",
}

def generate_tree(dir_path: Path, prefix: str = ""):
    """Recursively yields text lines forming a tree structure."""

    try:
        contents = sorted(
            [
                path for path in dir_path.iterdir()
                if not path.name.startswith(".")
                and path.name not in EXCLUDED_DIRS
            ],
            key=lambda x: (x.is_file(), x.name.lower())
        )
    except PermissionError:
        return

    pointers = ["├── "] * (len(contents) - 1) + ["└── "]

    for pointer, path in zip(pointers, contents):
        yield f"{prefix}{pointer}{path.name}"

        if path.is_dir():
            extension = "│   " if pointer == "├── " else "    "
            yield from generate_tree(path, prefix=prefix + extension)


def main():
    target_dir = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(".")

    if not target_dir.exists():
        print(f"Error: {target_dir} does not exist.")
        return

    print(target_dir.resolve().name)

    for line in generate_tree(target_dir):
        print(line)


if __name__ == "__main__":
    main()