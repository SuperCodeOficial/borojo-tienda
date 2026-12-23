import { expect, test, type Page } from "@playwright/test";

/*
 * Nota: con `cacheComponents`, Next conserva oculta la página anterior
 * (<Activity>), así que algunos textos existen dos veces en el DOM. Por eso
 * se buscan por rol (que ignora lo oculto) o dentro de una región concreta.
 */

/**
 * Compra completa, como la haría una persona: buscar, abrir el detalle,
 * agregar, revisar el carrito, escribir el envío y pagar con tarjeta de prueba.
 * Los datos van marcados con «PRUEBA».
 */

async function buscar(page: Page, texto: string) {
  // Hay un buscador para celular y otro para escritorio: se usa el visible.
  const buscador = page.getByRole("searchbox", { name: "Buscar productos" }).filter({ visible: true });
  await buscador.fill(texto);
  await buscador.press("Enter");
}

async function llenarEnvio(page: Page) {
  await page.getByLabel("Nombre y apellido").fill("Cliente PRUEBA");
  await page.getByLabel(/^Celular/).fill("3001234567");
  await page.getByLabel("Correo electrónico").fill("prueba@ejemplo.com");
  await page.getByLabel("Departamento").selectOption("Chocó");
  await page.getByLabel("Ciudad o municipio").fill("Quibdó");
  await page.getByLabel(/^Dirección/).fill("Carrera 1 # 2-3 PRUEBA");
}

test("compra completa con tarjeta de prueba aprobada", async ({ page }) => {
  await page.goto("/");
  await buscar(page, "pulpa de borojo");

  await expect(page).toHaveURL(/\/productos\?q=pulpa\+de\+borojo/);
  await page.getByRole("link", { name: "Pulpa de borojó familiar", exact: true }).first().click();

  // Detalle: 2 unidades al carrito.
  await expect(page.getByRole("heading", { level: 1, name: "Pulpa de borojó familiar" })).toBeVisible();
  await page.getByRole("button", { name: "Agregar una unidad" }).click();
  await page.getByRole("button", { name: /agregar al carrito/i }).click();
  await expect(page.getByRole("status").filter({ hasText: "Agregaste 2 unidades" })).toBeVisible();

  // Carrito: 2 × 26.900 = 53.800 + 12.000 de envío.
  await page.getByRole("link", { name: "Ver carrito" }).click();
  await expect(page.getByRole("heading", { name: "Pulpa de borojó familiar" })).toBeVisible();
  await expect(
    page.getByRole("list", { name: "Productos en el carrito" }).getByLabel("Cantidad", { exact: true }),
  ).toHaveValue("2");
  await page.getByRole("link", { name: "Continuar con el envío" }).click();

  // Envío: primero se comprueba la validación y luego se llena.
  await page.getByRole("button", { name: "Guardar y revisar el pedido" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "campos marcados" })).toBeVisible();
  await llenarEnvio(page);
  await page.getByRole("button", { name: "Guardar y revisar el pedido" }).click();

  // Revisión.
  await expect(page).toHaveURL(/\/pedido\/revision$/);
  await expect(page.getByText("Cliente PRUEBA")).toBeVisible();
  await page.getByRole("link", { name: "Continuar al pago" }).click();

  // Pago con la Visa de prueba aprobada.
  await expect(page).toHaveURL(/\/pedido\/pago$/);
  await page.getByRole("button", { name: "Usar la tarjeta Visa aprobada" }).click();
  await page.getByLabel("Nombre en la tarjeta").fill("CLIENTE PRUEBA");
  await page.getByRole("button", { name: /^Pagar \$\s?65\.800$/ }).click();

  // Confirmación.
  await expect(page).toHaveURL(/\/pedido\/confirmacion$/, { timeout: 15_000 });
  await expect(page.getByRole("heading", { level: 1, name: /¡Gracias, Cliente!/ })).toBeVisible();
  await expect(page.getByText(/^TB-\d{8}-[A-Z0-9]{6}$/)).toBeVisible();

  // El carrito quedó vacío.
  await page.goto("/carrito");
  await expect(page.getByRole("heading", { name: "Tu carrito está vacío" })).toBeVisible();
});

test("el carrito se mantiene al recargar la página", async ({ page }) => {
  await page.goto("/productos/coco-del-pacifico");
  await page.getByRole("button", { name: /agregar al carrito/i }).click();
  await page.goto("/carrito");
  await page.reload();
  await expect(page.getByRole("heading", { name: "Coco del Pacífico" })).toBeVisible();
});

test("la tarjeta de prueba rechazada muestra el error y no vacía el carrito", async ({ page }) => {
  await page.goto("/productos/coco-del-pacifico");
  await page.getByRole("button", { name: /agregar al carrito/i }).click();
  await page.goto("/pedido/envio");
  await llenarEnvio(page);
  await page.getByRole("button", { name: "Guardar y revisar el pedido" }).click();
  await page.getByRole("link", { name: "Continuar al pago" }).click();

  await page.getByRole("button", { name: "Usar la tarjeta Visa rechazada" }).click();
  await page.getByLabel("Nombre en la tarjeta").fill("CLIENTE PRUEBA");
  await page.getByRole("button", { name: /^Pagar/ }).click();

  // Next también usa role="alert" para anunciar el cambio de página: se filtra por el texto.
  await expect(page.getByRole("alert").filter({ hasText: "rechazó el pago" })).toBeVisible({ timeout: 15_000 });
  await expect(page).toHaveURL(/\/pedido\/pago$/);
});
