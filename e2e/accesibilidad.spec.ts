import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/**
 * Revisión automática de accesibilidad (axe-core, reglas WCAG 2.2 A y AA)
 * en las pantallas principales. No reemplaza la revisión manual con teclado
 * y lector de pantalla, pero detecta contraste, etiquetas, roles, etc.
 */

const PAGINAS = [
  ["inicio", "/"],
  ["catálogo", "/productos"],
  ["búsqueda sin resultados", "/productos?q=zzzz"],
  ["detalle", "/productos/pulpa-de-borojo"],
  ["detalle agotado", "/productos/avena-con-borojo"],
  ["nosotros", "/nosotros"],
  ["carrito vacío", "/carrito"],
  ["404", "/no-existe"],
] as const;

for (const [nombre, ruta] of PAGINAS) {
  test(`sin errores de accesibilidad: ${nombre}`, async ({ page }) => {
    await page.goto(ruta);
    await page.waitForLoadState("networkidle");
    const resultado = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(resultado.violations.map(({ id, help, nodes }) => ({ id, help, nodos: nodes.map((n) => n.target.join(" ")) }))).toEqual([]);
  });
}

test("sin errores de accesibilidad: carrito con productos y formulario de envío", async ({ page }) => {
  await page.goto("/productos/coco-del-pacifico");
  await page.getByRole("button", { name: /agregar al carrito/i }).click();

  for (const ruta of ["/carrito", "/pedido/envio"]) {
    await page.goto(ruta);
    await page.waitForLoadState("networkidle");
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    expect(violations.map((v) => v.id), ruta).toEqual([]);
  }
});

test("el enlace «Saltar al contenido» es lo primero al usar Tab", async ({ page, isMobile }) => {
  test.skip(isMobile, "En celular no se navega con Tab.");
  await page.goto("/");
  await page.keyboard.press("Tab");
  const enfocado = page.locator(":focus");
  await expect(enfocado).toHaveAccessibleName(/saltar al contenido/i);
  await expect(enfocado).toBeVisible();
});
