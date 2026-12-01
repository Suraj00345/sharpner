const PDFDocument = require("pdfkit");
const Expense = require("../models/Expense");
const mongoose = require("mongoose");

const downloadPDFReport = async (req, res) => {
  try {
    // Get the authenticated user's MongoDB ObjectId
    const userId = req.user?._id;

    if (!userId || !mongoose.isValidObjectId(userId)) {
      return res.status(401).json({
        message: "Unauthorized. Please log in again.",
      });
    }

    // Fetch only this user's expenses from MongoDB
    const expenses = await Expense.find({ userId })
      .sort({ createdAt: -1 })
      .lean();

    if (expenses.length === 0) {
      return res.status(404).json({
        message: "No expenses found to generate a report.",
      });
    }

    const doc = new PDFDocument({
      margin: 50,
      size: "A4",
    });

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="Expense_Report.pdf"',
    );

    // Handle errors occurring while generating the PDF stream
    doc.on("error", (error) => {
      console.error("PDF Stream Error:", error);
      if (!res.headersSent) {
        res.status(500).end();
      } else {
        res.destroy(error);
      }
    });

    doc.pipe(res);

    // Colors
    const PRIMARY_COLOR = "#1E293B";
    const ACCENT_COLOR = "#2563EB";
    const TEXT_MUTED = "#64748B";
    const BG_LIGHT = "#F8FAFC";
    const BORDER_COLOR = "#E2E8F0";

    // Page layout
    const PAGE_LEFT = 50;
    const PAGE_RIGHT = 545;
    const CONTENT_WIDTH = PAGE_RIGHT - PAGE_LEFT;
    const PAGE_BOTTOM = 742;

    // Header
    doc
      .fillColor(PRIMARY_COLOR)
      .font("Helvetica-Bold")
      .fontSize(22)
      .text("EXPENSE REPORT", PAGE_LEFT, 45);

    doc
      .fillColor(TEXT_MUTED)
      .font("Helvetica")
      .fontSize(9)
      .text(
        `Generated on: ${new Date().toLocaleDateString("en-IN", {
          dateStyle: "medium",
        })}`,
        PAGE_LEFT,
        72,
      );

    doc
      .moveTo(PAGE_LEFT, 90)
      .lineTo(PAGE_RIGHT, 90)
      .lineWidth(2)
      .strokeColor(ACCENT_COLOR)
      .stroke();

    // Calculate total expense amount
    const totalAmount = expenses.reduce(
      (sum, expense) => sum + Number(expense.amount || 0),
      0,
    );

    // Summary card
    doc
      .roundedRect(PAGE_LEFT, 105, CONTENT_WIDTH, 50, 6)
      .fillColor(BG_LIGHT)
      .fillAndStroke(BG_LIGHT, BORDER_COLOR);

    doc
      .fillColor(TEXT_MUTED)
      .font("Helvetica-Bold")
      .fontSize(8)
      .text("TOTAL TRANSACTIONS", 70, 116)
      .text("TOTAL EXPENSE SPENT", 350, 116);

    doc
      .fillColor(PRIMARY_COLOR)
      .fontSize(13)
      .text(`${expenses.length} Records`, 70, 130);

    doc.fillColor(ACCENT_COLOR).text(
      `INR ${totalAmount.toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`,
      350,
      130,
      { width: 175 },
    );

    // Draw table header
    const drawTableHeader = (y) => {
      doc.rect(PAGE_LEFT, y, CONTENT_WIDTH, 24).fillColor(PRIMARY_COLOR).fill();

      doc
        .fillColor("#FFFFFF")
        .font("Helvetica-Bold")
        .fontSize(9)
        .text("DATE", 60, y + 7, { width: 85 })
        .text("CATEGORY", 150, y + 7, { width: 95 })
        .text("DESCRIPTION", 250, y + 7, { width: 175 })
        .text("AMOUNT", 435, y + 7, {
          width: 100,
          align: "right",
        });

      return y + 24;
    };

    let currentY = drawTableHeader(175);

    // Render expense rows
    expenses.forEach((expense, index) => {
      const descriptionText = String(expense.description || "-");
      const categoryText = String(expense.category || "General");

      // Calculate row height based on the tallest cell
      doc.font("Helvetica").fontSize(9);

      const descriptionHeight = doc.heightOfString(descriptionText, {
        width: 175,
      });

      const categoryHeight = doc.heightOfString(categoryText, {
        width: 95,
      });

      const rowHeight = Math.max(descriptionHeight, categoryHeight, 10) + 12;

      // Start a new page if the row will not fit
      if (currentY + rowHeight > PAGE_BOTTOM) {
        doc.addPage();
        currentY = drawTableHeader(50);
      }

      // Alternating row background
      if (index % 2 === 0) {
        doc
          .rect(PAGE_LEFT, currentY, CONTENT_WIDTH, rowHeight)
          .fillColor(BG_LIGHT)
          .fill();
      }

      const formattedDate = expense.createdAt
        ? new Date(expense.createdAt).toLocaleDateString("en-IN")
        : "N/A";

      const formattedAmount = `INR ${Number(expense.amount || 0).toLocaleString(
        "en-IN",
        {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        },
      )}`;

      // Render row cells
      doc.font("Helvetica").fontSize(9).fillColor(PRIMARY_COLOR);

      doc.text(formattedDate, 60, currentY + 6, {
        width: 85,
      });

      doc.text(categoryText, 150, currentY + 6, {
        width: 95,
      });

      doc.text(descriptionText, 250, currentY + 6, {
        width: 175,
      });

      doc.text(formattedAmount, 435, currentY + 6, {
        width: 100,
        align: "right",
      });

      // Row separator
      doc
        .moveTo(PAGE_LEFT, currentY + rowHeight)
        .lineTo(PAGE_RIGHT, currentY + rowHeight)
        .lineWidth(0.5)
        .strokeColor(BORDER_COLOR)
        .stroke();

      currentY += rowHeight;
    });

    // Grand total
    if (currentY + 35 > PAGE_BOTTOM) {
      doc.addPage();
      currentY = 50;
    }

    currentY += 12;

    doc
      .font("Helvetica-Bold")
      .fontSize(10)
      .fillColor(PRIMARY_COLOR)
      .text("Grand Total:", 320, currentY, {
        width: 100,
        align: "right",
      });

    doc.fillColor(ACCENT_COLOR).text(
      `INR ${totalAmount.toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`,
      435,
      currentY,
      {
        width: 100,
        align: "right",
      },
    );

    // Finish PDF generation
    doc.end();
  } catch (error) {
    console.error("PDF Generation Error:", error);

    if (!res.headersSent) {
      return res.status(500).json({
        message: "Internal server error while generating PDF",
      });
    }

    return res.destroy(error);
  }
};

module.exports = { downloadPDFReport };
