Take a look at this nginx snippet:

```nginx
location /media {
    alias /srv/web/media/;
}
```

When nginx maps a URL prefix to another directory with `alias`, it strips the exact `location` prefix. Then it appends whatever remains onto `alias`. Leaving the trailing slash off `location` while keeping it on `alias` is what lets paths climb upward. (Dropping it only on `alias` breaks normal lookups instead.)

A request like `/media/banner.png` behaves normally, since removing `/media` leaves `/banner.png` and `/srv/web/media//banner.png` collapses to `/srv/web/media/banner.png`. Things go sideways once a request starts with `/media..`, since nginx treats `media..` as an ordinary folder name during URL normalization. That leaves the dots intact until `/media` gets stripped, turning them into a leading `..` appended to `/srv/web/media/`. Because nginx serves static files under its own permissions, it skips checks you'd only enforce inside the app runtime.

Adding a trailing slash to both `location /media/` and `alias /srv/web/media/;` keeps that substitution locked to a directory boundary.
