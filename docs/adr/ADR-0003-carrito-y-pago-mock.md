# ADR-0003: Carrito persistente y pago simulado

- Estado: Aceptado
- Fecha: 2026-12-21

## Contexto

El MVP requiere un carrito funcional y un checkout demostrativo sin integrar proveedores
reales ni backend. La plantilla debe permitir sustituir ambos por adaptadores reales sin
tocar la UI.

## Decisión

1. Ampliar `CartStore` con líneas agrupadas, cantidades, `clear()` y `onChange()`.
2. Persistir el carrito en `localStorage` (`pbe-cart`) desde un adaptador local con
   degradación segura si el almacenamiento no está disponible.
3. Publicar `cart:changed` y `checkout:completed` en el event-bus tipado.
4. Implementar `PaymentProvider` con un mock que confirma importes positivos.
5. Usar `<dialog>` nativo para el drawer y formularios nativos con `autocomplete`,
   `required` y `:user-invalid` para el checkout.

## Consecuencias

- Positivas: flujo completo demostrable y testeable; sin datos bancarios reales; la UI
  depende solo de contratos; el historial del carrito sobrevive a recargas.
- Negativas: `localStorage` no está sincronizado entre pestañas y el mock no valida
  tarjetas reales. Se documenta explícitamente como demostración.
- Un backend puede reemplazar el adaptador sin cambios en componentes ni pruebas de UI.

## Alternativa descartada

Estado global con librería externa: añade dependencia y acoplamiento innecesarios para un
carrito pequeño; el bus de eventos y el contrato cubren la necesidad de desacoplamiento.
