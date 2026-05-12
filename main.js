const { app, BrowserWindow, ipcMain, net } = require("electron");
const axios = require("axios");
const path = require("path");

const { db, initDb } = require("./src/database/local_database");

function createWindow() {
  const win = new BrowserWindow({
    width: 2000,
    height: 900,
    webPreferences: {
      preload: path.join(__dirname, "/src/database/preload.js"),
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  win.loadURL("http://localhost:5173");
}

app.whenReady().then(() => {
  initDb();
  createWindow();
});

let authToken = "";

ipcMain.on("update-token", (event, token) => {
  authToken = token;
});

ipcMain.handle("save-invoice", async (event, data) => {
  const { maChiNhanh, phuongThuc, danhSachSanPham } = data;

  const invoice_uuid = `${maChiNhanh}_${require("crypto").randomUUID()}`;

  const totalAmount = danhSachSanPham.reduce(
    (sum, item) => sum + (item.giaBan + item.giaUpsize) * item.soLuong,
    0,
  );

  const insertInvoice = db.prepare(
    "INSERT INTO HOA_DON (uuid, maChiNhanh, phuongThuc, triGia, sync_status) VALUES (?, ?, ?, ?, ?)",
  );
  const insertDetail = db.prepare(
    "INSERT INTO CTHD (uuid, maSanPham, maKichCo, soLuong, giaBan, giaUpsize) VALUES (?, ?, ?, ?, ?, ?)",
  );

  // Transaction
  const transaction = db.transaction((uuid, branch, method, total, details) => {
    insertInvoice.run(uuid, branch, method, total, "pending");

    for (const item of details) {
      insertDetail.run(
        uuid,
        item.maSanPham,
        item.maKichCo,
        item.soLuong,
        item.giaBan,
        item.giaUpsize,
      );
    }
  });

  try {
    transaction(
      invoice_uuid,
      maChiNhanh,
      phuongThuc,
      totalAmount,
      danhSachSanPham,
    );

    return { success: true, uuid: invoice_uuid };
  } catch (error) {
    console.error("Database Error:", error);
    return { success: false, error: error.message };
  }
});

async function syncInvoices() {
  console.log("--- Dang kiem tra dong bo... ---");

  try {
    const pendingInvoices = db
      .prepare(
        `
      SELECT * FROM HOA_DON
      WHERE sync_status = 'pending' OR sync_status = 'failed'
      LIMIT 5
    `,
      )
      .all();

    if (pendingInvoices.length === 0) {
      console.log("+ Khong co hoa don de dong bo");
      return;
    }

    for (const invoice of pendingInvoices) {
      const details = db
        .prepare(
          `
        SELECT * FROM CTHD
        WHERE UUID = ?
      `,
        )
        .all(invoice.uuid);

      const payload = {
        uuid: invoice.uuid,
        maChiNhanh: invoice.maChiNhanh,
        phuongThuc: invoice.phuongThuc,
        triGia: invoice.triGia,
        ngayTao: invoice.ngayTao,
        chiTietHoaDon: details.map((item) => ({
          maSanPham: item.maSanPham,
          maKichCo: item.maKichCo,
          soLuong: item.soLuong,
          giaBan: item.giaBan,
          giaUpsize: item.giaUpsize,
        })),
      };

      try {
        db.prepare(
          "UPDATE HOA_DON SET sync_status = 'syncing' WHERE uuid = ?",
        ).run(invoice.uuid);

        const response = await axios.post(
          `http://localhost:6767/api/invoice/sync`,
          payload,
          {
            timeout: 10000,
            headers: {
              Authorization: `Bearer ${authToken}`,
              "Content-Type": "application/json",
            },
          },
        );

        if (response.status === 200 || response.status === 201) {
          db.prepare(
            "UPDATE HOA_DON SET sync_status = 'succeed' WHERE uuid = ?",
          ).run(invoice.uuid);
          console.log("Da dong bo hoa don uuid = ", invoice.uuid);
        }
      } catch (err) {
        console.log("Loi dong bo: ", err.message);
        db.prepare(
          "UPDATE HOA_DON SET sync_status = 'failed' WHERE uuid = ?",
        ).run(invoice.uuid);
      }
    }
  } catch (globalErr) {
    console.error("Loi tien trinh sync ngam:", globalErr);
  }
}

setInterval(syncInvoices, 5000);
