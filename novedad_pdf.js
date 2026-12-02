/* PDF del Reporte de Novedades de Salud y Lesiones */
(function () {
  function pdf() {
    return new window.jspdf.jsPDF({ orientation: "portrait", unit: "mm", format: "letter" });
  }

  function fdate(v) {
    if (!v) return "—";
    const p = String(v).split("-");
    return p.length === 3 ? p[2] + "/" + p[1] + "/" + p[0] : v;
  }

  window.NovedadPDF = {
    descargar: function (r) {
      const doc = pdf();
      const M = 16, W = 216 - M * 2;
      let y = 16;

      const salto = (n) => { if (y + n > 270) { doc.addPage(); y = 18; } };
      const texto = (t, size, style, gap) => {
        doc.setFont("helvetica", style || "normal");
        doc.setFontSize(size || 9);
        doc.splitTextToSize(String(t), W).forEach((ln) => {
          salto(5);
          doc.text(ln, M, y);
          y += (size || 9) * 0.42;
        });
        y += gap == null ? 2 : gap;
      };
      const campo = (label, value) => texto(label + ": " + (value || "—"), 9, "normal", 1);

      doc.setFont("helvetica", "bold"); doc.setFontSize(10.5); doc.setTextColor(27, 58, 107);
      doc.text("GRUPO HELSE S.A.S.", M, y);
      doc.setFont("helvetica", "normal"); doc.setFontSize(7.5); doc.setTextColor(100, 115, 130);
      doc.text("Código: FOR-SST-001 · Versión 001 · Emisión 10/11/2026", 216 - M, y, { align: "right" });
      y += 3;
      doc.setDrawColor(27, 58, 107); doc.setLineWidth(0.6); doc.line(M, y, 216 - M, y);
      y += 8;

      doc.setFont("helvetica", "bold"); doc.setFontSize(12.5); doc.setTextColor(20, 30, 45);
      doc.text("REPORTE DE NOVEDADES DE SALUD Y LESIONES", 108, y, { align: "center" });
      y += 8;

      texto("1. DATOS DEL COLABORADOR", 9.5, "bold", 2);
      campo("Fecha del reporte", fdate(r.fecha_reporte) + "   Hora: " + (r.hora_reporte || "—"));
      campo("Nombre completo", r.nombre);
      campo("Documento", r.cedula || "—");
      campo("Cargo", r.cargo + "   Área: " + (r.area || "—"));
      campo("Responsable que recibe", r.responsable_recibe);
      y += 2;

      texto("2. TIPO DE NOVEDAD", 9.5, "bold", 2);
      texto((r.tipos && r.tipos.length ? r.tipos.join(" · ") : "—"), 9, "normal", 3);

      texto("3. DESCRIPCIÓN DE LA NOVEDAD", 9.5, "bold", 2);
      campo("Fecha en que ocurrió o inició", fdate(r.fecha_ocurrencia));
      campo("Parte del cuerpo afectada", r.parte_cuerpo || "—");
      texto("Descripción: " + (r.descripcion || "—"), 9, "normal", 2);
      campo("¿Afecta la manipulación de productos?", r.afecta_manipulacion || "—");
      campo("¿Tuvo contacto con productos o superficies?", r.contacto_productos || "—");
      texto("Actividad que realizaba: " + (r.actividad || "—"), 9, "normal", 3);

      texto("4. ACCIONES INMEDIATAS ADOPTADAS", 9.5, "bold", 2);
      texto((r.acciones && r.acciones.length ? r.acciones.join(" · ") : "—"), 9, "normal", 3);

      texto("5. EVALUACIÓN Y SEGUIMIENTO", 9.5, "bold", 2);
      campo("¿Requiere valoración médica?", r.requiere_valoracion || "—");
      campo("¿Requiere restricción o reubicación?", r.requiere_restriccion || "—");
      campo("¿Productos potencialmente afectados?", r.productos_afectados || "—");
      campo("¿Se realizó seguimiento?", r.seguimiento || "—");
      campo("Fecha de seguimiento", fdate(r.fecha_seguimiento));
      y += 2;

      texto("6. AUTORIZACIÓN PARA RETORNO", 9.5, "bold", 2);
      texto(r.retorno || "—", 9, "normal", 2);
      campo("Fecha de verificación", fdate(r.fecha_verificacion));
      campo("Responsable de la verificación", r.responsable_verificacion || "—");
      y += 2;

      texto("7. RESPONSABLES", 9.5, "bold", 2);
      campo("Colaborador que reporta", r.nombre);
      campo("Responsable de bodega", r.resp_bodega || "—");
      campo("Responsable SG-SST / RR.HH.", r.resp_sst || "—");
      y += 2;

      texto("8. OBSERVACIONES ADICIONALES", 9.5, "bold", 2);
      texto(r.observaciones || "—", 9, "normal", 8);

      // Firma del colaborador
      salto(52);
      if (r.firma_imagen) {
        try {
          const fmt = r.firma_imagen.indexOf("data:image/jpeg") === 0 ? "JPEG" : "PNG";
          doc.addImage(r.firma_imagen, fmt, M, y, 58, 22);
        } catch (e) { /* sin firma */ }
      }
      y += 24;
      doc.setDrawColor(120, 130, 145); doc.setLineWidth(0.3); doc.line(M, y, M + 58, y);
      y += 4;
      doc.setFont("helvetica", "bold"); doc.setFontSize(8);
      doc.text("Firma del colaborador", M, y);
      doc.setFont("helvetica", "normal");
      doc.text("Nombre: " + (r.nombre || "—"), M + 62, y);
      y += 12;

      // Líneas para los otros responsables
      doc.setDrawColor(160, 170, 180);
      doc.line(M, y, M + 58, y); doc.line(M + 62, y, M + 120, y);
      y += 4;
      doc.setFontSize(7.5);
      doc.text("Responsable de bodega", M, y);
      doc.text("Responsable SG-SST / RR.HH.", M + 62, y);

      doc.setFontSize(7); doc.setTextColor(120, 130, 145);
      doc.text("Documento confidencial · Grupo Helse S.A.S. · No registrar diagnósticos médicos detallados.", 108, 280, { align: "center" });

      const nombre = (r.nombre || "colaborador").replace(/[^\wáéíóúÁÉÍÓÚñÑ ]/g, "").trim().replace(/\s+/g, "_");
      doc.save("Reporte_Novedad_Salud_" + nombre + ".pdf");
    }
  };
})();
