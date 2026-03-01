"use client";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export default function DownloadButton({ data, title }: { data: any[], title: string }) {
  const exportPDF = () => {
    const doc = new jsPDF();
    
    doc.text("Jadwal Roster Pelajaran", 14, 15);
    
    const tableColumn = ["Hari", "Jam Ke", "Mata Pelajaran", "Guru"];
    const tableRows = data.map(item => [
      item.day,
      item.slot,
      item.subject,
      item.teacher
    ]);

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 20,
      theme: 'grid',
      headStyles: { fillColor: [79, 70, 229] } // Warna Indigo Tailwind
    });

    doc.save(`${title}.pdf`);
  };

  return (
    <div className="flex gap-2">
      <button 
        onClick={exportPDF}
        className="bg-red-500 hover:bg-red-600 text-white px-6 py-2 rounded-lg font-bold flex items-center gap-2 transition-all"
      >
        <span>PDF</span>
      </button>
    </div>
  );
}