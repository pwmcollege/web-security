Setting permissions on every single object individually gets miserable fast. Think about a photo app with private albums! Instead of tagging 500 pictures one by one, you put permissions on the album, and every photo inside inherits them. The album is the *parent*, and each photo is a *child*.

```text
vacation/
  img-12.jpg
tax-scans/
  img-99.jpg
```

Now suppose you can open `vacation`, and a request asks for `img-99.jpg` inside `vacation`. Can you access `vacation`? Yes! Does `img-99.jpg` exist? Also yes! If the server checks those two things separately, it can accidentally hand over `tax-scans/img-99.jpg`! It has to check the link between them too: that the child actually belongs to that parent.
