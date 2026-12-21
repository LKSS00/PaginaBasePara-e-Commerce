# Contribución

## 1. Flujo AIUP

Todo trabajo se registra como incremento AIUP:

1. Crear un issue con criterios de aceptación.
2. Ramas `feature/<id>-<resumen>` desde `main`.
3. Commits usando Conventional Commits (`feat:`, `fix:`, `docs:`, `test:`, `refactor:`).
4. Pull request con descripción, guías de Modern Web Guidance aplicadas y checklist de DoD.
5. Merge tras CI verde y aprobación del Product Owner.

## 2. Checklist de Definition of Done

- [ ] Criterios de aceptación cumplidos.
- [ ] Tests nuevos/actualizados y `npm test` en verde.
- [ ] `npm run test:e2e` en verde si cambia un flujo crítico.
- [ ] `npm run lint` y `npm run typecheck` en verde.
- [ ] Documentación formal actualizada (TSDoc, `docs/`, CHANGELOG).
- [ ] Accesibilidad, responsive y rendimiento verificados.
- [ ] Sin cambios directos en el núcleo para añadir funciones (usar registro/adaptador).

## 3. Estilo

- Código en inglés; documentación en español formal.
- TypeScript estricto; sin `any` salvo justificación documentada.
- CSS con tokens y propiedades lógicas; respetar capas definidas.
- HTML semántico y controles nativos.

## 4. Consulta obligatoria

Antes de implementar o modificar UI, ejecutar:

```bash
npx -y modern-web-guidance@latest search "<capacidad>"
npx -y modern-web-guidance@latest retrieve "<id>"
```

Registrar los IDs empleados en la descripción del PR.
