import os
import subprocess
import datetime

def backup(db_name, output_dir="~/backups"):
    output_dir = os.path.expanduser(output_dir)

    timestamp = datetime.datetime.now().strftime("%Y%m%d_%H%M%S")
    backup_path = os.path.join(output_dir, f"{db_name}_backup_{timestamp}")

    os.makedirs(output_dir, exist_ok=True)

    command = [
        "mongodump",
        "--db", db_name,
        "--out", backup_path
    ]

    try:
        subprocess.run(command, check=True)
        print(f"Backup completed successfully at: {backup_path}")
    except subprocess.CalledProcessError as e:
        print("Backup failed:", e)

if __name__ == "__main__":

    backup("task_management_system")
