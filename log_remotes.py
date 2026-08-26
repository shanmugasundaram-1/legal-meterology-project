import subprocess
res = subprocess.run(["git", "remote", "-v"], capture_output=True, text=True)
with open("remote_log.txt", "w") as f:
    f.write(res.stdout)
