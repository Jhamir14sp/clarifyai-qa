import { expect, test } from "@playwright/test";
import { htmlToText } from "@/domain/html-to-text";

test.describe("htmlToText", () => {
  test("null, vacío o solo etiquetas → null", () => {
    expect(htmlToText(null)).toBeNull();
    expect(htmlToText(undefined)).toBeNull();
    expect(htmlToText("")).toBeNull();
    expect(htmlToText("<div><br></div><p>&nbsp;</p>")).toBeNull();
  });

  test("bloques y saltos de línea se convierten en líneas", () => {
    expect(htmlToText("<div>Uno</div><div>Dos<br>Tres</div><p>Cuatro</p>")).toBe(
      "Uno\nDos\nTres\nCuatro",
    );
  });

  test("listas → líneas con guion; formato en línea se elimina", () => {
    expect(htmlToText("<ul><li><b>Dado</b> un carrito</li><li><i>cuando</i> pago</li></ul>")).toBe(
      "- Dado un carrito\n- cuando pago",
    );
  });

  test("decodifica entidades con nombre, numéricas y acentos", () => {
    expect(htmlToText("S/&nbsp;200 &amp; 10&nbsp;% &quot;Cupón&quot; &#39;x&#39; &#x41; &aacute;&ntilde;")).toBe(
      "S/ 200 & 10 % \"Cupón\" 'x' A áñ",
    );
  });

  test("no decodifica dos veces", () => {
    expect(htmlToText("&amp;lt;b&amp;gt;")).toBe("&lt;b&gt;");
  });

  test("elimina script, style y comentarios", () => {
    expect(htmlToText("<style>.x{}</style><!-- nota --><div>Texto</div><script>alert(1)</script>")).toBe(
      "Texto",
    );
  });

  test("texto plano sin HTML se conserva (normalizando espacios)", () => {
    expect(htmlToText("  Dado   un  carrito  ")).toBe("Dado un carrito");
  });
});
