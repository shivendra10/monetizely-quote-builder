import * as XLSX from "xlsx";


export const exportQuoteToExcel =
  async (quoteData: any) => {
    const response = await fetch(
      "/sample-quote.xlsx"
    );
   
    const arrayBuffer =
      await response.arrayBuffer();
 
    const workbook = XLSX.read(
      arrayBuffer,
      {
        type: "array",
      }
    );

    const sheetName =
      workbook.SheetNames[0];

    const worksheet =
      workbook.Sheets[sheetName];

    // Dynamic values fill
    console.log('quoteData',quoteData);

    worksheet["B5"] = {
      t: "s",
      v: String(
        quoteData.CustomerName || ""
      ),

    };

    worksheet["B6"] = {
      t: "s",
      v: `Acme Corp - ${quoteData.QuoteId} Proposal`		
,
    };
   

    worksheet["B7"] = {
      t: "n",
      v: quoteData.QuoteDate,
    };
    worksheet["B8"] = {
      t: "n",
      v: quoteData.ValidUntil,
    };
    

    worksheet["B12"] = {
      t: "s",
      v: quoteData.Tier,
    };

    worksheet["B13"] = {
      t: "s",
      v: quoteData.Seats,
    };
    worksheet["D19"] = {
        t: "s",
        v: `$${Number(
            quoteData.BasePrice || 0
        ).toFixed(2)}`,
    };
    const startRow = 20;
    let row=0;
    quoteData.Addons.forEach((addon: any, index: number) => {
     row = startRow + index;

    worksheet[`A${row}`] = {
        t: "s",
        v: `Add-on: ${addon.name}`,
    };

    

    worksheet[`D${row}`] = {
        t: "s",
        v: `$${Number(addon.price)}`,
    };
    });
    worksheet[`D${row+1}`] = {
        t: "s",
        v: "Total",
    };
    worksheet[`D${row+1}`] = {
        t: "s",
        v: `$${Number(
            quoteData.FinalTotal || 0
        ).toFixed(2)}`,
    };

    

    const excelBuffer = XLSX.write(
      workbook,
      {
        bookType: "xlsx",
        type: "array",
      }
    );

    const blob = new Blob(
      [excelBuffer],
      {
        type: "application/octet-stream",
      }
    );

    const url = window.URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "final-quote.xlsx";

    document.body.appendChild(link);
    link.click();

    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  };