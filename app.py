from flask import Flask, jsonify, render_template, request


app = Flask(__name__)


@app.route("/")
@app.route("/index.html")
def home():
    return render_template("index.html")


@app.route("/terms")
@app.route("/terms.html")
def terms():
    return render_template("terms.html")


@app.route("/privacy")
@app.route("/privacy.html")
def privacy():
    return render_template("privacy.html")


@app.post("/api/analyze")
def analyze():
    payload = request.get_json(silent=True) or {}
    situation = payload.get("situation", "").strip()

    if not situation:
        return jsonify({"error": "A situation is required."}), 400

    return jsonify(
        {
            "situation": situation,
            "message": "Python backend is ready for AI/ML analysis.",
        }
    )


if __name__ == "__main__":
    app.run(debug=True, use_reloader=False)
