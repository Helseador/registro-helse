/* PDF de Evaluación de Proveedores */
(function () {
  function pdf() {
    return new window.jspdf.jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  }

  const CRITERIOS = [
    "Cumplimiento y entrega",
    "Calidad y cumplimiento de especificaciones técnicas",
    "Documentación y garantías",
    "Servicio pos venta",
    "Precio",
    "Capacidad instalada",
    "Soporte técnico"
  ];

  function fmt(v) {
    return (v == null || v === "") ? "" : String(v).replace(".", ",");
  }
  function fdate(v) {
    if (!v) return "";
    const p = String(v).split("-");
    return p.length === 3 ? p[2] + "/" + p[1] + "/" + p[0] : v;
  }

  window.EvaluacionPDF = {
    descargar: function (r) {
      const doc = pdf();
      const M = 8;
      const X = [8, 72, 106, 212, 289];
      let y = 8;

      const line = (x1, y1, x2, y2) => { doc.setDrawColor(50, 50, 50); doc.setLineWidth(0.25); doc.line(x1, y1, x2, y2); };
      const rect = (c1, c2, h) => {
        doc.setDrawColor(50, 50, 50); doc.setLineWidth(0.25);
        doc.rect(X[c1], y, X[c2 + 1] - X[c1], h);
      };
      const put = (c1, c2, text, opts) => {
        const o = opts || {};
        doc.setFont("helvetica", o.bold ? "bold" : "normal");
        doc.setFontSize(o.size || 6.8);
        const w = X[c2 + 1] - X[c1] - 2;
        const lines = doc.splitTextToSize(String(text || ""), w);
        let ty = y + 3.2;
        lines.forEach((ln) => { doc.text(ln, X[c1] + 1, ty, { align: o.align || "left" }); ty += (o.size || 6.8) * 0.38; });
      };
      const fila = (h, celdas) => {
        celdas.forEach((c) => {
          rect(c[0], c[1], h);
          if (c[2] != null) put(c[0], c[1], c[2], c[3]);
        });
        y += h;
      };

      // Encabezado 1-3
      const hHead = 13;
      doc.setDrawColor(50, 50, 50); doc.setLineWidth(0.25);
      doc.rect(X[0], y, X[1] - X[0], hHead);
      doc.rect(X[1], y, X[3] - X[1], hHead);
      doc.rect(X[3], y, X[4] - X[3], hHead);
      doc.setFont("helvetica", "bold"); doc.setFontSize(10);
      doc.text("EVALUACIÓN DE PROVEEDORES", (X[1] + X[3]) / 2, y + 8, { align: "center" });
      doc.setFont("helvetica", "normal"); doc.setFontSize(6.5);
      doc.text("Código: FT.SST.004.01", X[3] + 2, y + 4);
      doc.text("Emisión: 16-01-2026", X[3] + 2, y + 8);
      doc.text("Modificación: 16-01-2026", X[3] + 2, y + 12);
      doc.text("Página 1", X[3] + 2, y + 15.5);
      y += hHead;

      fila(5, [[0, 0, "Nombre o Razón social de proveedores:", { bold: true }], [1, 3, r.proveedor, {}]]);
      fila(5, [[0, 0, "CC / NIT:", { bold: true }], [1, 3, r.nit, {}]]);
      fila(5, [[0, 0, "Lugar evaluación:", { bold: true }], [1, 3, r.lugar, {}]]);
      fila(5, [[0, 0, "Fecha evaluación:", { bold: true }], [1, 3, fdate(r.fecha_evaluacion), {}]]);
      fila(5, [[0, 0, "Tipo de contrato:", { bold: true }], [1, 3, r.tipo_contrato, {}]]);

      fila(2, [[0, 3, "", {}]]);
      fila(6, [[0, 3, "Verificado el cumplimiento o no de los factores de evaluación establecidos en la siguiente tabla, se calificará al Proveedor con un Puntaje entre 0.0 a 5.0 puntos, conforme a los siguientes criterios:", { size: 6.5 }]]);

      fila(5, [[0, 0, "CARACTERÍSTICAS", { bold: true, align: "center" }], [1, 1, "PUNTAJE", { bold: true, align: "center" }], [2, 2, "OBSERVACIONES", { bold: true, align: "center" }], [3, 3, "CALIFICACIÓN", { bold: true, align: "center" }]]);

      const crits = r.criterios || [];
      CRITERIOS.forEach((nombre, i) => {
        const c = crits[i] || {};
        fila(5, [
          [0, 0, nombre, { size: 6.5 }],
          [1, 1, "Entre 0,0 y 5,0", { align: "center", size: 6.3 }],
          [2, 2, c.observacion || "", { size: 6.3 }],
          [3, 3, fmt(c.puntaje), { align: "center", bold: true, size: 7 }]
        ]);
      });

      fila(5, [[0, 2, "Promedio", { bold: true }], [3, 3, fmt(r.promedio), { align: "center", bold: true, size: 8 }]]);
      fila(2, [[0, 3, "", {}]]);
      fila(5, [[0, 3, "CRITERIOS", { bold: true, align: "center" }]]);
      fila(5, [[0, 0, "Criterios de Calificación Definida", { bold: true, align: "center" }], [1, 1, "PUNTAJE", { bold: true, align: "center" }], [2, 3, "RESULTADO", { bold: true, align: "center" }]]);
      fila(5, [[0, 0, "", {}], [1, 1, "4,5 - 5,0", { align: "center" }], [2, 3, "Excelente - Proveedor confiable y recomendado.", {}]]);
      fila(5, [[0, 0, "", {}], [1, 1, "3,9 - 4,4", { align: "center" }], [2, 3, "Bueno - Proveedor confiable.", {}]]);
      fila(5, [[0, 0, "", {}], [1, 1, "3,0-3,8", { align: "center" }], [2, 3, "Regular - Proveedor poco confiable. Condicionado y/o Sancionado", {}]]);
      fila(5, [[0, 0, "", {}], [1, 1, "0,0 - 2,9", { align: "center" }], [2, 3, "No Confiable - Proveedor NO confiable. Restringido.", {}]]);

      fila(2, [[0, 3, "", {}]]);
      fila(5, [[0, 3, "OBSERVACIONES:", { bold: true }]]);
      fila(9, [[0, 3, r.observaciones || "", { size: 6.5 }]]);
      fila(5, [[0, 1, "Elaboró", { bold: true, align: "center" }], [2, 2, "Revisó", { bold: true, align: "center" }], [3, 3, "Aprobó", { bold: true, align: "center" }]]);
      fila(5, [[0, 1, "Equipo SST", { align: "center" }], [2, 2, "Coordinadora de SST", { align: "center" }], [3, 3, "Representante Legal", { align: "center" }]]);
      fila(7, [[0, 1, r.elaboro || "", { align: "center" }], [2, 2, r.reviso || "", { align: "center" }], [3, 3, r.aprobo || "", { align: "center" }]]);

      // Resultado
      doc.setFont("helvetica", "normal"); doc.setFontSize(7);
      doc.text("Resultado: " + fmt(r.promedio) + " / 5,0 — " + (r.calificacion || ""), M, y + 4);

      // Firma
      let sy = y + 8;
      doc.setFont("helvetica", "bold"); doc.setFontSize(7);
      doc.text("Firma del elaborador", M, sy);
      if (r.firma_imagen) {
        try {
          const fmtImg = r.firma_imagen.indexOf("data:image/jpeg") === 0 ? "JPEG" : "PNG";
          doc.addImage(r.firma_imagen, fmtImg, M, sy + 2, 55, 16);
        } catch (e) { /* sin firma */ }
      }
      sy += 20;
      doc.setDrawColor(120, 130, 145); doc.setLineWidth(0.3); doc.line(M, sy, M + 55, sy);
      sy += 4;
      doc.setFont("helvetica", "normal"); doc.setFontSize(6.5);
      doc.text("Nombre: " + (r.elaboro || ""), M, sy);

      const nombre = (r.proveedor || "proveedor").replace(/[^\wáéíóúÁÉÍÓÚñÑ ]/g, "").trim().replace(/\s+/g, "_");
      doc.save("Evaluacion_Proveedor_" + nombre + ".pdf");
    }
  };
})();
