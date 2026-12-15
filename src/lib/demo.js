// Carga diferida de la demo guiada (driver.js) para no penalizar la carga inicial.
export const iniciarDemo = () => import('./demoTour').then((m) => m.iniciarDemo())
