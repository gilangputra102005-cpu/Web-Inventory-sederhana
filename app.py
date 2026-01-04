from flask import Flask, request, jsonify, render_template
from flask_cors import CORS
import json, os
from datetime import datetime

app = Flask(__name__)
CORS(app)

# ================== PATH DATA ==================
DATA_DIR = "data"
BARANG_FILE = os.path.join(DATA_DIR, "data_barang.json")
MASUK_FILE = os.path.join(DATA_DIR, "barang_masuk.json")
KELUAR_FILE = os.path.join(DATA_DIR, "barang_keluar.json")

os.makedirs(DATA_DIR, exist_ok=True)

# ================== HELPER ==================
def load_json(path):
    if not os.path.exists(path):
        return []
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)

def save_json(path, data):
    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2)

# ================== VIEW ==================
@app.route("/")
def index():
    return render_template("index.html")

# ================== API BARANG ==================
@app.route("/api/barang", methods=["GET", "POST"])
def barang():
    data = load_json(BARANG_FILE)

    if request.method == "GET":
        return jsonify(data)

    new_item = request.json
    data.append(new_item)
    save_json(BARANG_FILE, data)
    return jsonify({"status": "success"})

# ================== UPDATE & DELETE BARANG ==================
@app.route("/api/barang/<kode>", methods=["PUT", "DELETE"])
def barang_detail(kode):
    data = load_json(BARANG_FILE)

    if request.method == "DELETE":
        data = [b for b in data if b["kode_barang"] != kode]
        save_json(BARANG_FILE, data)
        return jsonify({"status": "deleted"})

    if request.method == "PUT":
        payload = request.json
        for b in data:
            if b["kode_barang"] == kode:
                b.update(payload)
                save_json(BARANG_FILE, data)
                return jsonify({"status": "updated"})
        return jsonify({"error": "Barang tidak ditemukan"}), 404

# ================== BARANG MASUK ==================
@app.route("/api/masuk", methods=["GET", "POST"])
def barang_masuk():
    masuk = load_json(MASUK_FILE)
    barang = load_json(BARANG_FILE)

    if request.method == "GET":
        return jsonify(masuk)

    payload = request.json
    payload["created_at"] = datetime.now().isoformat()

    # update stok
    for b in barang:
        if b["kode_barang"] == payload["kode"]:
            b["stok"] += int(payload["jumlah"])
            break

    masuk.append(payload)
    save_json(MASUK_FILE, masuk)
    save_json(BARANG_FILE, barang)

    return jsonify({"status": "barang masuk tersimpan"})

# ================== BARANG KELUAR ==================
@app.route("/api/keluar", methods=["GET", "POST"])
def barang_keluar():
    keluar = load_json(KELUAR_FILE)
    barang = load_json(BARANG_FILE)

    if request.method == "GET":
        return jsonify(keluar)

    payload = request.json
    payload["created_at"] = datetime.now().isoformat()

    # update stok
    for b in barang:
        if b["kode_barang"] == payload["kode"]:
            if b["stok"] < int(payload["jumlah"]):
                return jsonify({"error": "Stok tidak cukup"}), 400
            b["stok"] -= int(payload["jumlah"])
            break

    keluar.append(payload)
    save_json(KELUAR_FILE, keluar)
    save_json(BARANG_FILE, barang)

    return jsonify({"status": "barang keluar tersimpan"})

# ================== RUN ==================
if __name__ == "__main__":
    app.run(debug=True, port=5000)
