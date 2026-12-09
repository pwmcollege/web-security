from flask import Flask

app = Flask(__name__)


@app.get("/health")
def health():
    return "OK\n", 200


app.config["MAX_CONTENT_LENGTH"] = 0
application = app
