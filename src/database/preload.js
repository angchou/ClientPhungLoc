const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("electronAPI", {
  saveInvoice: (invoiceData) => ipcRenderer.invoke("save-invoice", invoiceData),
  getPendingInvoices: () => ipcRenderer.invoke("get-pending-invoices"),

  setToken: (token) => ipcRenderer.send("update-token", token),
});
