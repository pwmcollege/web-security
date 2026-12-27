Filesystems handle two kinds of paths. A *relative path* like `notes/42.txt` starts from a base directory. An *absolute path* starts with `/` and anchors at the filesystem root.

Standard path-joining helpers exist to avoid double slashes and handle platform rules. They also follow a quirk that trips people up. Pass an absolute path as the second argument, and the helper drops the base directory completely. It works like running `cd /var/data` from `/srv/home/alice`, landing in `/var/data` instead of `/srv/home/alice/var/data`.

Plain string concatenation behaves differently. Gluing `/` between two strings yields `//`, which Unix collapses inside the base directory. A path joiner discards the prefix instead, so filtering only upward segments leaves rooted paths untouched.
