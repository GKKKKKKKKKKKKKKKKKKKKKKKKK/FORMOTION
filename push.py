import os
import sys
import shutil
import subprocess
from datetime import datetime
from pathlib import Path


GITIGNORE_ITEMS = [
    ".claude/",
    ".codex/",
    ".env",
    ".env.*",
    "*.local",
    "node_modules/",
    "dist/",
    ".DS_Store",
    "Thumbs.db",
    ".vscode/",
    ".idea/",
]

UNCACHE_ITEMS = [
    ".claude",
    ".codex",
    ".env",
    "node_modules",
    "dist",
]

DEFAULT_BRANCH = "main"


def run(cmd, check=True):
    print(f"\n[RUN] {' '.join(cmd)}")

    result = subprocess.run(
        cmd,
        text=True,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE
    )

    if result.stdout:
        print(result.stdout.strip())

    if result.stderr:
        print(result.stderr.strip())

    if check and result.returncode != 0:
        print("\n[ERROR] 命令执行失败")
        sys.exit(result.returncode)

    return result


def check_git():
    if not shutil.which("git"):
        print("[ERROR] 没有检测到 Git，请先安装 Git")
        sys.exit(1)


def check_git_identity():
    name = run(["git", "config", "--global", "user.name"], check=False)
    email = run(["git", "config", "--global", "user.email"], check=False)

    if not name.stdout.strip() or not email.stdout.strip():
        print("\n[ERROR] Git 用户信息还没有配置")
        print("请先执行下面两条命令：")
        print('git config --global user.name "你的名字"')
        print('git config --global user.email "你的邮箱"')
        sys.exit(1)


def confirm_project_dir():
    print("当前目录：")
    print(os.getcwd())

    choice = input("\n确认这是你的项目根目录吗？y/N: ").strip().lower()

    if choice != "y":
        print("[STOP] 已取消。请先 cd 到项目根目录后再运行。")
        sys.exit(0)


def ensure_gitignore():
    gitignore_path = Path(".gitignore")

    old_content = ""
    if gitignore_path.exists():
        old_content = gitignore_path.read_text(encoding="utf-8", errors="ignore")

    lines_to_add = []

    for item in GITIGNORE_ITEMS:
        if item not in old_content:
            lines_to_add.append(item)

    if lines_to_add:
        with gitignore_path.open("a", encoding="utf-8") as f:
            if old_content and not old_content.endswith("\n"):
                f.write("\n")

            f.write("\n# Auto excluded by push_to_github.py\n")

            for item in lines_to_add:
                f.write(item + "\n")

        print("[OK] 已更新 .gitignore")
    else:
        print("[OK] .gitignore 已包含排除规则")


def init_repo():
    if not Path(".git").exists():
        run(["git", "init"])
    else:
        print("[OK] 当前目录已经是 Git 仓库")

    run(["git", "branch", "-M", DEFAULT_BRANCH])

    root = run(["git", "rev-parse", "--show-toplevel"])
    print(f"\n[INFO] 当前 Git 根目录：{root.stdout.strip()}")

    current_dir = str(Path.cwd()).replace("\\", "/")
    git_root = root.stdout.strip().replace("\\", "/")

    if current_dir.lower() != git_root.lower():
        print("\n[WARNING] 当前 Git 根目录不是当前项目目录")
        print("这可能会把上级目录里的文件一起提交。")
        print("当前目录：", current_dir)
        print("Git 根目录：", git_root)

        choice = input("是否继续？y/N: ").strip().lower()
        if choice != "y":
            print("[STOP] 已取消")
            sys.exit(0)


def setup_remote(repo_url):
    result = run(["git", "remote", "get-url", "origin"], check=False)

    if result.returncode == 0:
        old_url = result.stdout.strip()
        print(f"[INFO] 当前 origin: {old_url}")

        if old_url != repo_url:
            choice = input("origin 地址不同，是否替换为新的 GitHub 地址？y/N: ").strip().lower()

            if choice == "y":
                run(["git", "remote", "set-url", "origin", repo_url])
            else:
                print("[INFO] 保留原 origin 地址")
    else:
        run(["git", "remote", "add", "origin", repo_url])


def remove_cached_excluded():
    """
    如果这些目录以前被 Git 跟踪过，这一步会从 Git 索引中移除，
    但不会删除本地真实文件。
    """
    for item in UNCACHE_ITEMS:
        run(["git", "rm", "-r", "--cached", "--ignore-unmatch", item], check=False)


def commit_and_push():
    run(["git", "add", "-A"])

    status = run(["git", "status", "--short"], check=False)

    if not status.stdout.strip():
        print("[INFO] 没有新的文件需要提交")
    else:
        msg = input("\n请输入 commit message，直接回车使用默认值: ").strip()

        if not msg:
            msg = f"Update project files {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}"

        run(["git", "commit", "-m", msg])

    run(["git", "push", "-u", "origin", DEFAULT_BRANCH])


def main():
    print("=== Auto Push Local Project To GitHub ===")

    check_git()
    check_git_identity()
    confirm_project_dir()

    repo_url = input(
        "\n请输入 GitHub 仓库地址，例如：\n"
        "git@github.com:username/repo.git\n"
        "或：\n"
        "https://github.com/username/repo.git\n"
        "> "
    ).strip()

    if not repo_url:
        print("[ERROR] GitHub 地址不能为空")
        sys.exit(1)

    ensure_gitignore()
    init_repo()
    setup_remote(repo_url)
    remove_cached_excluded()
    commit_and_push()

    print("\n[DONE] 已完成推送")


if __name__ == "__main__":
    main()