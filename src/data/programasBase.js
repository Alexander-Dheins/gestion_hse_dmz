// Estructura de los programas anuales del área (actividades, temas y frecuencias), tomada de los archivos de DIMARZA.
// Los nombres de clientes se reemplazaron por las unidades mineras ficticias de la demo.
export const BASE = {
 "passo": [
  {
   "objetivo": "Cumplir con la normativa legal vigente",
   "especifico": "Identificar los requisitos legales aplicables",
   "actividad": "Actualizar la matriz de requisitos legales de SST trimestralmente y/o cada vez que se expida un requisito legal aplicable a la organización de acuerdo con su actividad económica.",
   "indicador": "(N° total de requisitos legales implementados trimestralmente con evidencia en el periodo / N° total de requisitos legales identificados aplicables en el periodo a DIMARZA) x 100%",
   "meta": "1",
   "responsable": "Jefe de HSE",
   "periodicidad": "Trimestral",
   "meses": [
    5,
    8,
    11
   ]
  },
  {
   "objetivo": "Cumplir con la normativa legal vigente",
   "especifico": "Identificar los requisitos legales aplicables",
   "actividad": "Actualizar la política SIG y asegurar su difusión",
   "indicador": "No aplica",
   "meta": "1",
   "responsable": "Jefe de HSE",
   "periodicidad": "Anual",
   "meses": [
    11
   ]
  },
  {
   "objetivo": "Cumplir con la normativa legal vigente",
   "especifico": "Identificar los requisitos legales aplicables",
   "actividad": "Actualizar el mapa de riesgos y asegurar su difusión",
   "indicador": "[(N° de Mapas de Riesgo Realizados) / (N° total de Mapa de Riesgo identificados)] x 100",
   "meta": "1",
   "responsable": "Jefe de HSE",
   "periodicidad": "Anual",
   "meses": [
    11
   ]
  },
  {
   "objetivo": "Cumplir con la normativa legal vigente",
   "especifico": "Identificar los requisitos legales aplicables",
   "actividad": "Evaluar los requisitos legales aplicables a la organización de acuerdo con su actividad económica",
   "indicador": "(N° total de requisitos legales implementados coon evidencia / N° total de requisitos legales identificados aplicables a DIMARZA) x 100%",
   "meta": "1",
   "responsable": "Encargado SIG",
   "periodicidad": "Anual",
   "meses": [
    6
   ]
  },
  {
   "objetivo": "Crear cultura de Seguridad",
   "especifico": "Capacitar temas de seguridad y salud en el trabajo",
   "actividad": "Capacitar a los trabajadores deacuerdo al programa de Capacitaciones",
   "indicador": "[(N° total de trabajadores capacitados) / (N° total de trabajadores programadas)] x 100",
   "meta": "0.8",
   "responsable": "Jefe de HSE",
   "periodicidad": "Mensual",
   "meses": [
    3,
    4,
    5,
    6,
    7,
    8,
    9,
    10
   ]
  },
  {
   "objetivo": "Prevenir accidentes y enfermedades",
   "especifico": "Interiorizar el deber de reportar los accidentes. Generar aprendizajes organizacionales a partir de los reportes de accidentes. Controlar los factores de riesgo ocupacional.",
   "actividad": "Calcular Indice de TRIR en base a las estadisticas. Informe mensual de estadisticas de seguridad (accidentes, incidentes, enfermedades ocup.)",
   "indicador": "N° de accidentes mortales e incapacitantes en el mes x 1000 000 / Horas-hombre trabajadas en el mes",
   "meta": "<1.5",
   "responsable": "Jefe de HSE",
   "periodicidad": "Mensual",
   "meses": [
    3,
    4,
    5,
    6,
    7,
    8,
    9,
    10,
    11
   ]
  },
  {
   "objetivo": "Prevenir accidentes y enfermedades",
   "especifico": "Interiorizar el deber de reportar los accidentes. Generar aprendizajes organizacionales a partir de los reportes de accidentes. Controlar los factores de riesgo ocupacional.",
   "actividad": "Difundir el flash report de todos los accidentes ocurridos.",
   "indicador": "[(N° total de flas report difundidos) / (N° total de accidentes opcurridos)] x 100",
   "meta": "1",
   "responsable": "Jefe de HSE",
   "periodicidad": "Trimestral",
   "meses": [
    5,
    8,
    11
   ]
  },
  {
   "objetivo": "Prevenir accidentes y enfermedades",
   "especifico": "Interiorizar el deber de reportar los accidentes. Generar aprendizajes organizacionales a partir de los reportes de accidentes. Controlar los factores de riesgo ocupacional.",
   "actividad": "Ejecución del programa de simulacros",
   "indicador": "[(N°de simulacros ejecutados) / (N° de simulacros programados)] x 100",
   "meta": "1",
   "responsable": "Jefe de HSE",
   "periodicidad": "Mensual",
   "meses": [
    4,
    7,
    9,
    11
   ]
  },
  {
   "objetivo": "Prevenir accidentes y enfermedades",
   "especifico": "Interiorizar el deber de reportar los accidentes. Generar aprendizajes organizacionales a partir de los reportes de accidentes. Controlar los factores de riesgo ocupacional.",
   "actividad": "Ejecutar del Programa Anual de Monitoreos de agentes ocupacionales (Agentes Fisicos, Quimicos, Biologicos, Psicosociales y Factores de Riesgo Disergonmico)",
   "indicador": "N° de monitoreos de agentes ocupacionales ejecutados/ N° de monitoreos programados",
   "meta": "1",
   "responsable": "Gerente de SO",
   "periodicidad": "Anual",
   "meses": [
    10
   ]
  },
  {
   "objetivo": "Prevenir accidentes y enfermedades",
   "especifico": "Interiorizar el deber de reportar los accidentes. Generar aprendizajes organizacionales a partir de los reportes de accidentes. Controlar los factores de riesgo ocupacional.",
   "actividad": "Ejecución del programa de inspecciones",
   "indicador": "[(N° de Inspecciones ejecutadas) / (N° total de Inspecciones programadas)] x 100",
   "meta": "1",
   "responsable": "Jefe de HSE",
   "periodicidad": "Anual",
   "meses": [
    0,
    1,
    2,
    3,
    4,
    5,
    6,
    7,
    8,
    9,
    10,
    11
   ]
  },
  {
   "objetivo": "Gestionar la identificación de Peligros, Evaluación de Riesgos y Controles.",
   "especifico": "Identificar Peligros, Evaluar riesgos y Aplicar Controles",
   "actividad": "Revisar y actualizar los IPERC por puestos de trabajo de la organización.",
   "indicador": "[(N° de IPERC por puesto de trabajo aprobados) / (N° de IPERC por puesto de trabajo de la organización)] x 100",
   "meta": "1",
   "responsable": "Jefe de HSE",
   "periodicidad": "Anual",
   "meses": [
    5
   ]
  },
  {
   "objetivo": "Fomentar la consulta y participación de los trabajadores",
   "especifico": "Programar Reuniones de CSST Cumplir de acuerdos del CSST",
   "actividad": "Programar, invitar y ejecutar reuniones del CSST",
   "indicador": "[(N° de Reuniones ejecutadas) / (N° total de reuniones programadas)] x 100",
   "meta": "1",
   "responsable": "Responsable de HSE Comité SST",
   "periodicidad": "Mensual",
   "meses": [
    3,
    4,
    5,
    6,
    7,
    8,
    9,
    10,
    11
   ]
  },
  {
   "objetivo": "Fomentar la consulta y participación de los trabajadores",
   "especifico": "Programar Reuniones de CSST Cumplir de acuerdos del CSST",
   "actividad": "Realizar el seguimiento al cumplimiento de acuerdos del CSST.",
   "indicador": "[(N° de acuerdos ejecutados) / (N° de acuerdos)] x 100",
   "meta": "1",
   "responsable": "Responsable de HSE Comité SST",
   "periodicidad": "Mensual",
   "meses": [
    3,
    4,
    5,
    6,
    7,
    8,
    9,
    10,
    11
   ]
  },
  {
   "objetivo": "Fomentar la consulta y participación de los trabajadores",
   "especifico": "Programar Reuniones de CSST Cumplir de acuerdos del CSST",
   "actividad": "Elaborar el informe trimestral y presentar máxima autoridad de la organización",
   "indicador": "[(N° de informes presentados) / (N° de informes programados] x 100",
   "meta": "1",
   "responsable": "Responsable de HSE Comité SST",
   "periodicidad": "Trimestral",
   "meses": [
    5,
    8,
    11
   ]
  },
  {
   "objetivo": "Fomentar la consulta y participación de los trabajadores",
   "especifico": "Programar Reuniones de CSST Cumplir de acuerdos del CSST",
   "actividad": "Elaborar el informe anual y presentar máxima autoridad de la organización",
   "indicador": "Cantidad de informe anual del CSST",
   "meta": "<2.0",
   "responsable": "Responsable de HSE Comité SST",
   "periodicidad": "Anual",
   "meses": [
    11
   ]
  },
  {
   "objetivo": "Mejorar continuamente el sistema de gestión",
   "especifico": "Realizar auditorías Realizar revisiones por la alta direccion",
   "actividad": "Realizar auditorías al Sistema de Gestión de SST",
   "indicador": "[(N°de auditorías de ejecutadas) / (N° N° de auditorías programadas)] x 100 %",
   "meta": "1",
   "responsable": "Encargado SIG",
   "periodicidad": "Anual",
   "meses": [
    3,
    4,
    5,
    6,
    7,
    8,
    10,
    11
   ]
  },
  {
   "objetivo": "Mejorar continuamente el sistema de gestión",
   "especifico": "Realizar auditorías Realizar revisiones por la alta direccion",
   "actividad": "Realizar revisiones al Sistema de Gestión de Seguridad por la alta direccion",
   "indicador": "Cantidad de revisiones a la Gestión de Seguridad y Salud en el Trabajo por la alta dirección en el año.",
   "meta": "1",
   "responsable": "Gerente General / Gerente HSE",
   "periodicidad": "Anual",
   "meses": [
    8
   ]
  },
  {
   "objetivo": "Mejorar continuamente el sistema de gestión",
   "especifico": "Realizar auditorías Realizar revisiones por la alta direccion",
   "actividad": "Realizar las Acciones Correctivas como resultados de la Auditoria al Sistema de Gestión de SST",
   "indicador": "(N° de Acciones Correctivas ejecutadas) / (N° total de Acciones Correctivas propuestas) x 100%",
   "meta": "1",
   "responsable": "Responsables de area",
   "periodicidad": "Anual",
   "meses": [
    9
   ]
  }
 ],
 "monitoreos": [
  {
   "grupo": "Monitoreo de Agentes Físicos",
   "nombre": "Ruido Ocupacional",
   "area": "Operaciones / Transportes",
   "dirigido": "Personal Operativo / Conductores de vehículos",
   "frecuencia": "ANUAL",
   "meses": [
    10
   ]
  },
  {
   "grupo": "Monitoreo de Agentes Físicos",
   "nombre": "Iluminación",
   "area": "Operaciones / Administrativos",
   "dirigido": "Personal Operativo / Personal que trabaja en oficina",
   "frecuencia": "ANUAL",
   "meses": [
    10
   ]
  },
  {
   "grupo": "Monitoreo de Agentes Físicos",
   "nombre": "Vibración Mano / Brazo",
   "area": "Operaciones",
   "dirigido": "Personal Operativo",
   "frecuencia": "ANUAL",
   "meses": [
    10
   ]
  },
  {
   "grupo": "Monitoreo de Agentes Químicos",
   "nombre": "Humos Metálicos",
   "area": "Operaciones",
   "dirigido": "Personal Operativo",
   "frecuencia": "ANUAL",
   "meses": [
    10
   ]
  },
  {
   "grupo": "Monitoreo de Agentes Químicos",
   "nombre": "Material particulado",
   "area": "Operaciones",
   "dirigido": "Personal Operativo",
   "frecuencia": "ANUAL",
   "meses": [
    10
   ]
  },
  {
   "grupo": "Monitoreo Agentes Ergonómicos",
   "nombre": "Movimientos Repetitivos",
   "area": "Administrativos / Operaciones / Transportes",
   "dirigido": "Personal Operativo / Conductores de vehículos / Personal que trabaja en oficina",
   "frecuencia": "ANUAL",
   "meses": [
    10
   ]
  },
  {
   "grupo": "Monitoreo Agentes Ergonómicos",
   "nombre": "Posturas inadecuadas",
   "area": "Operaciones",
   "dirigido": "Personal Operativo",
   "frecuencia": "ANUAL",
   "meses": [
    10
   ]
  },
  {
   "grupo": "Monitoreo Agentes Ergonómicos",
   "nombre": "Sobreesfuerzos",
   "area": "Operaciones",
   "dirigido": "Personal Operativo",
   "frecuencia": "ANUAL",
   "meses": [
    10
   ]
  },
  {
   "grupo": "Agentes Psicosociales",
   "nombre": "Riesgo Psicosocial",
   "area": "Administrativos / Operaciones / Transportes",
   "dirigido": "Personal Operativo / Conductores de vehículos / Personal que trabaja en oficina",
   "frecuencia": "ANUAL",
   "meses": [
    10
   ]
  },
  {
   "grupo": "RANGO",
   "nombre": "VALORACIÓN O NIVELES",
   "area": "DESCRIPCIÓN",
   "dirigido": "",
   "frecuencia": "",
   "meses": []
  },
  {
   "grupo": "95% - 100%",
   "nombre": "EXCELENTE",
   "area": "EL DESEMPEÑO ES CON EFICIENCIA",
   "dirigido": "",
   "frecuencia": "",
   "meses": []
  },
  {
   "grupo": "80% - 94%",
   "nombre": "BUENO",
   "area": "EL DESEMPEÑO ES NORMAL",
   "dirigido": "",
   "frecuencia": "",
   "meses": []
  },
  {
   "grupo": "60% - 79%",
   "nombre": "REGULAR",
   "area": "EL DESEMPEÑO PRESENTA DIFICULTADES",
   "dirigido": "",
   "frecuencia": "",
   "meses": []
  },
  {
   "grupo": "50% - 59%",
   "nombre": "BAJO",
   "area": "RESOLVERA EL DESEMPEÑO CON AYUDA EXTERNA",
   "dirigido": "",
   "frecuencia": "",
   "meses": []
  }
 ],
 "simulacros": [
  {
   "nombre": "(*) SIMULACRO NACIONAL MULTIPELIGRO - DIURNO (29/05/2026) (Primeros Auxilios y evacuación) (Taller 1,2 y 4)",
   "area": "SEGURIDAD",
   "dirigido": "Todo el personal",
   "frecuencia": "ANUAL",
   "plan": {
    "T1": [
     4
    ],
    "T2": [
     4
    ],
    "T4": [
     4
    ]
   }
  },
  {
   "nombre": "SIMULACRO DE LUCHA CONTRA INCENDIOS (Taller 1,2 y 4)",
   "area": "SEGURIDAD",
   "dirigido": "Todo el personal",
   "frecuencia": "ANUAL",
   "plan": {
    "T1": [
     4
    ],
    "T2": [
     4
    ],
    "T4": [
     4
    ]
   }
  },
  {
   "nombre": "(*) SIMULACRO NACIONAL MULTIPELIGRO - VESPERTINO (14/08/2026) (Primeros Auxilios y evacuación) (Taller 1,2 y 4)",
   "area": "SEGURIDAD",
   "dirigido": "Todo el personal",
   "frecuencia": "ANUAL",
   "plan": {
    "T1": [
     7
    ],
    "T2": [
     7
    ],
    "T4": [
     7
    ]
   }
  },
  {
   "nombre": "SIMULACRO DE PRIMEROS AUXILIOS (Taller 1,2 y 4)",
   "area": "SEGURIDAD",
   "dirigido": "Todo el personal",
   "frecuencia": "ANUAL",
   "plan": {
    "T1": [
     7
    ],
    "T2": [
     7
    ],
    "T4": [
     7
    ]
   }
  },
  {
   "nombre": "SIMULACRO DE MANEJO DE DERRAMES MENORES (materiales peligrosos) (Taller 2, Taller 4)",
   "area": "SEGURIDAD / MEDIO AMBIENTE",
   "dirigido": "Personal de talleres y conductores",
   "frecuencia": "ANUAL",
   "plan": {
    "T1": [],
    "T2": [
     9
    ],
    "T4": [
     9
    ]
   }
  },
  {
   "nombre": "SIMULACRO DE ACCIDENTE VEHICULAR (Taller 2)",
   "area": "SEGURIDAD",
   "dirigido": "Personal de talleres y conductores",
   "frecuencia": "ANUAL",
   "plan": {
    "T1": [],
    "T2": [
     11
    ],
    "T4": []
   }
  }
 ],
 "auditorias": [
  {
   "tipo": "Interna",
   "proceso": "Sistema de Gestión de Seguridad y Salud en el trabajo.",
   "alcance": "Procesos administrativos y operativos de sede central Arequipa.",
   "criterios": "Ley 29783 ley de SST, D.S. 005-2012-TR . D.S. 024 Reglamento de SSO en Minería y normativa vigente aplicable en materia de seguridad y salud en el trabajo.",
   "auditado": "Dueños del proceso de la organización.",
   "equipo": "Auditor autorizado por MINTRA",
   "responsable": "Gerente Sr. HSE",
   "meses": [
    9
   ]
  },
  {
   "tipo": "Interna",
   "proceso": "Sistema de Gestión de Seguridad y Salud en el trabajo.",
   "alcance": "De los servicios de: \"Maniobras con camión grúa y mantenimiento mecánico de equipos de planta concentradora\" que se realizan en MMG U.M. Cerro Azul. Nota: Para presentar homologación con la certificadora",
   "criterios": "Ley 29783 ley de SST, D.S. 005-2012-TR . D.S. 024 Reglamento de SSO en Minería y normativa vigente aplicable en materia de seguridad y salud en el trabajo.",
   "auditado": "Dueños del proceso de la organización.",
   "equipo": "Auditor autorizado por MINTRA",
   "responsable": "Encargado SIG",
   "meses": [
    5
   ]
  },
  {
   "tipo": "Interna",
   "proceso": "Sistema de Gestión de Seguridad y Salud en el trabajo.",
   "alcance": "Servicio de \"Mantenimiento de equipos en planta concentradora\" Nota: Para presentar homologación con BV-U.M. Rumi Wasi",
   "criterios": "Ley 29783 ley de SST, D.S. 005-2012-TR . D.S. 024 Reglamento de SSO en Minería y normativa vigente aplicable en materia de seguridad y salud en el trabajo.",
   "auditado": "Dueños del proceso de la organización.",
   "equipo": "Auditor autorizado por MINTRA",
   "responsable": "Encargado SIG",
   "meses": [
    3
   ]
  },
  {
   "tipo": "Interna",
   "proceso": "Sistema de Gestión de Seguridad y Salud en el trabajo.",
   "alcance": "De los servicios de \"Alquiler camión grúa para maniobras e izajes con operador y rigger\" Nota: Para presentar homologación con BV- U.M. Rumi Wasi",
   "criterios": "Ley 29783 ley de SST, D.S. 005-2012-TR . D.S. 024 Reglamento de SSO en Minería y normativa vigente aplicable en materia de seguridad y salud en el trabajo.",
   "auditado": "Dueños del proceso de la organización.",
   "equipo": "Auditor Interno de SGC",
   "responsable": "Encargado SIG",
   "meses": [
    10
   ]
  },
  {
   "tipo": "Interna",
   "proceso": "Sistema de Gestión de Seguridad y Salud en el trabajo.",
   "alcance": "De los servicios de \"Transporte de carga sobredimensional\" Nota: Para presentar homologación con BV- U.M. Rumi Wasi",
   "criterios": "Ley 29783 ley de SST, D.S. 005-2012-TR . D.S. 024 Reglamento de SSO en Minería y normativa vigente aplicable en materia de seguridad y salud en el trabajo.",
   "auditado": "Dueños del proceso de la organización.",
   "equipo": "Auditor Interno de SGC",
   "responsable": "Encargado SIG",
   "meses": [
    10
   ]
  },
  {
   "tipo": "Interna",
   "proceso": "Sistema de Gestión de Seguridad y Salud en el trabajo.",
   "alcance": "De los servicios de \"Servicio Task Force Permanente y Parada de Planta – Área Chancado, Recuperación de Mineral, Molinos y Chancado Pebbles\" que se realizan en Anglo American U.M. Kallpa Norte.",
   "criterios": "Ley 29783 ley de SST, D.S. 005-2012-TR . D.S. 024 Reglamento de SSO en Minería y normativa vigente aplicable en materia de seguridad y salud en el trabajo.",
   "auditado": "Dueños del proceso de la organización.",
   "equipo": "Auditor autorizado por MINTRA",
   "responsable": "Gerente Sr. HSE",
   "meses": [
    10
   ]
  },
  {
   "tipo": "Interna",
   "proceso": "Sistema de Gestión Ambiental.",
   "alcance": "Procesos administrativos y operativos de sede central Arequipa.",
   "criterios": "Sede Arequipa: Ley 28611 Ley General del Ambiente y normativa vigente aplicable",
   "auditado": "Dueños del proceso de la organización.",
   "equipo": "Auditor Interno de SGA",
   "responsable": "Gerente Sr. HSE",
   "meses": [
    7
   ]
  },
  {
   "tipo": "Interna",
   "proceso": "Sistema de Gestión Ambiental.",
   "alcance": "De los servicios de: \"Maniobras con camión grúa y mantenimiento mecánico de equipos de planta concentradora\" que se realizan en MMG U.M. Cerro Azul. Nota: Para presentar homologación con la certificadora",
   "criterios": "Ley 28611 Ley General del Ambiente y normativa vigente aplicable en materia de seguridad y salud en el trabajo.",
   "auditado": "Dueños del proceso de la organización.",
   "equipo": "Auditor Interno de SGA",
   "responsable": "Encargado SIG",
   "meses": [
    5
   ]
  },
  {
   "tipo": "Interna",
   "proceso": "Sistema de Gestión Ambiental.",
   "alcance": "“Servicio de mantenimiento de equipos en planta concentradora\" Nota: Para presentar homologación con BV-U.M. Rumi Wasi",
   "criterios": "Ley 28611 Ley General del Ambiente y normativa vigente aplicable en materia de seguridad y salud en el trabajo.",
   "auditado": "Dueños del proceso de la organización.",
   "equipo": "Auditor Interno de SGA",
   "responsable": "Encargado SIG",
   "meses": [
    5
   ]
  },
  {
   "tipo": "Interna",
   "proceso": "Sistema de Gestión Ambiental.",
   "alcance": "De los servicios de \"Alquiler camión grúa para maniobras e izajes con operador y rigger\" Nota: Para presentar homologación con BV- U.M. Rumi Wasi",
   "criterios": "Ley 28611 Ley General del Ambiente y normativa vigente aplicable en materia de seguridad y salud en el trabajo.",
   "auditado": "Dueños del proceso de la organización.",
   "equipo": "Auditor Interno de SGA",
   "responsable": "Encargado SIG",
   "meses": [
    10
   ]
  },
  {
   "tipo": "Interna",
   "proceso": "Sistema de Gestión Ambiental.",
   "alcance": "De los servicios de \"Transporte de carga sobredimensional\" Nota: Para presentar homologación con BV- U.M. Rumi Wasi",
   "criterios": "Ley 28611 Ley General del Ambiente y normativa vigente aplicable en materia de seguridad y salud en el trabajo.",
   "auditado": "Dueños del proceso de la organización.",
   "equipo": "Auditor Interno de SGA",
   "responsable": "Encargado SIG",
   "meses": [
    10
   ]
  },
  {
   "tipo": "Externa (Segunda parte)",
   "proceso": "Sistema de Gestión de Seguridad y Salud en el trabajo. Sistema de Gestión Ambiental.",
   "alcance": "Servicio de \"Mantenimiento Chancado y Overland (Áreas 210 - 220)\"",
   "criterios": "Ley 29783 ley de SST, D.S. 005-2012-TR . D.S. 024 Reglamento de SSO en Minería y normativa vigente aplicable en materia de seguridad y salud en el trabajo. Y Ley 28611 Ley General del Ambiente y normativa vigente aplicable en materia de seguridad y salud en el trabajo.",
   "auditado": "Dueños del proceso de la organización.",
   "equipo": "Cliente U.M. Pampa Roja",
   "responsable": "Gerente Sr. HSE",
   "meses": [
    5
   ]
  },
  {
   "tipo": "Externa (Segunda parte)",
   "proceso": "Capacidad Operativa; Seguridad y Salud Ocupacional; Gestión Ambiental y Relaciones Comunitarias",
   "alcance": "De los servicios de: \"Maniobras con camión grúa y mantenimiento mecánico de equipos de planta concentradora\"",
   "criterios": "Normativa, procedimientos, requisitos legales aplicables para los estándares auditados",
   "auditado": "Dueños del proceso de la organización.",
   "equipo": "Cliente MMG LAS BABAS con la certificadora",
   "responsable": "Encargado SIG",
   "meses": [
    8
   ]
  },
  {
   "tipo": "Externa (Segunda parte)",
   "proceso": "Situación Financiera. Legal. Capacidad Operativa. Gestión de Personal. Gestión de SSO. Gestión Ambiental. Gestión de Calidad. Compras, recepción. Comercial. Mantenimiento y Calibración. Compliance.",
   "alcance": "“Servicio de mantenimiento de equipos en planta concentradora\"",
   "criterios": "Normativa, procedimientos, requisitos legales aplicables para los estándares auditados",
   "auditado": "Dueños del proceso de la organización.",
   "equipo": "Cliente MINERA U.M. Rumi Wasi PERÚ S.A con Bureau Veritas",
   "responsable": "Encargado SIG",
   "meses": [
    6
   ]
  },
  {
   "tipo": "Externa (Segunda parte)",
   "proceso": "Situación Financiera. Legal. Capacidad Operativa. Gestión de Personal. Gestión de SSO. Gestión Ambiental. Gestión de Calidad. Compras, recepción. Comercial. Mantenimiento y Calibración. Compliance.",
   "alcance": "De los servicios de \"Alquiler camión grúa para maniobras e izajes con operador y rigger\" Nota: Para presentar homologación con BV- U.M. Rumi Wasi",
   "criterios": "Normativa, procedimientos, requisitos legales aplicables para los estándares auditados",
   "auditado": "Dueños del proceso de la organización.",
   "equipo": "Cliente MINERA U.M. Rumi Wasi PERÚ S.A con Bureau Veritas",
   "responsable": "Encargado SIG",
   "meses": [
    11
   ]
  },
  {
   "tipo": "Externa (Segunda parte)",
   "proceso": "Situación Financiera. Legal. Capacidad Operativa. Gestión de Personal. Gestión de SSO. Gestión Ambiental. Gestión de Calidad. Compras, recepción. Comercial. Mantenimiento y Calibración. Compliance.",
   "alcance": "De los servicios de \"Transporte de carga sobredimensional\" Nota: Para presentar homologación con BV- U.M. Rumi Wasi",
   "criterios": "Normativa, procedimientos, requisitos legales aplicables para los estándares auditados",
   "auditado": "Dueños del proceso de la organización.",
   "equipo": "Cliente MINERA U.M. Rumi Wasi PERÚ S.A con Bureau Veritas",
   "responsable": "Encargado SIG",
   "meses": [
    11
   ]
  }
 ],
 "capacitacion": [
  {
   "linea": "REQUERIDO POR EL ANEXO 6 DS 023-2017 EM",
   "tema": "Gestión de la seguridad y salud ocupacional basado en el reglamento de seguridad y salud ocupacional en funcion del DS 024 titulo III",
   "horas": 3,
   "modalidad": "VIRTUAL / PRESENCIAL",
   "ente": "EXTERNA",
   "tipo": "TEÓRICO",
   "dirigido": "GES-02 (gerencias, jefaturas, residentes, supervisión y línea de mando)",
   "frecuencia": "Anual",
   "meses": [
    4
   ]
  },
  {
   "linea": "REQUERIDO POR EL ANEXO 6 DS 023-2017 EM",
   "tema": "Notificación, investigación y reporte de incidentes, incidentes peligrosos, accidentes de trabajo e incidentes ambientales.",
   "horas": 3,
   "modalidad": "VIRTUAL",
   "ente": "EXTERNA",
   "tipo": "TEÓRICO",
   "dirigido": "GES-01 al GES-07 (todos los trabajadores; investigación según rol)",
   "frecuencia": "Anual",
   "meses": [
    1
   ]
  },
  {
   "linea": "REQUERIDO POR EL ANEXO 6 DS 023-2017 EM",
   "tema": "Liderazgo y motivación, Seguridad basada en el comportamiento.",
   "horas": 2,
   "modalidad": "VIRTUAL / PRESENCIAL",
   "ente": "INTERNA",
   "tipo": "TEÓRICO",
   "dirigido": "GES-02 (gerencias, jefaturas, residentes, supervisión y línea de mando)",
   "frecuencia": "Anual",
   "meses": [
    9
   ]
  },
  {
   "linea": "REQUERIDO POR EL ANEXO 6 DS 023-2017 EM",
   "tema": "Respuesta a emergencias por áreas específicas.(Emergencias de Seguridad y Ambiental)",
   "horas": 4,
   "modalidad": "VIRTUAL / PRESENCIAL",
   "ente": "EXTERNA",
   "tipo": "TEÓRICO",
   "dirigido": "GES-01 al GES-07 (protocolos y escenarios según área/actividad); práctica para brigadistas",
   "frecuencia": "Anual",
   "meses": [
    0
   ]
  },
  {
   "linea": "REQUERIDO POR EL ANEXO 6 DS 023-2017 EM",
   "tema": "IPERC",
   "horas": 4,
   "modalidad": "VIRTUAL",
   "ente": "EXTERNA",
   "tipo": "TEÓRICO",
   "dirigido": "GES-01 al GES-07 (nivel y profundidad según puesto e IPERC)",
   "frecuencia": "Anual",
   "meses": [
    1
   ]
  },
  {
   "linea": "REQUERIDO POR EL ANEXO 6 DS 023-2017 EM",
   "tema": "Trabajos en altura",
   "horas": 4,
   "modalidad": "VIRTUAL",
   "ente": "EXTERNA",
   "tipo": "TEÓRICO",
   "dirigido": "GES-02, GES-03, GES-04 y GES-05; GES-06/GES-07 solo si la tarea lo exige",
   "frecuencia": "Anual",
   "meses": [
    0
   ]
  },
  {
   "linea": "REQUERIDO POR EL ANEXO 6 DS 023-2017 EM",
   "tema": "Riesgo psicosocial",
   "horas": 2,
   "modalidad": "VIRTUAL",
   "ente": "INTERNA",
   "tipo": "TEÓRICO",
   "dirigido": "GES-01 al GES-07 (todos los trabajadores)",
   "frecuencia": "Anual",
   "meses": [
    0
   ]
  },
  {
   "linea": "REQUERIDO POR EL ANEXO 6 DS 023-2017 EM",
   "tema": "Mapa de riesgos",
   "horas": 2,
   "modalidad": "VIRTUAL",
   "ente": "EXTERNA",
   "tipo": "TEÓRICO",
   "dirigido": "GES-01 al GES-07 (todos los trabajadores)",
   "frecuencia": "Anual",
   "meses": [
    8
   ]
  },
  {
   "linea": "REQUERIDO POR EL ANEXO 6 DS 023-2017 EM",
   "tema": "Significado y uso del código de señales y colores.",
   "horas": 4,
   "modalidad": "VIRTUAL",
   "ente": "EXTERNA",
   "tipo": "TEÓRICO",
   "dirigido": "GES-01 al GES-07 (énfasis en personal que labora o ingresa a campo)",
   "frecuencia": "Anual",
   "meses": [
    4
   ]
  },
  {
   "linea": "REQUERIDO POR EL ANEXO 6 DS 023-2017 EM",
   "tema": "Auditoría, fiscalización e inspección de seguridad, salud ocupacional y medio ambiente.",
   "horas": 2,
   "modalidad": "VIRTUAL",
   "ente": "EXTERNA",
   "tipo": "TEÓRICO",
   "dirigido": "GES-02 (HSE/SIG, línea de mando y personal designado para auditorías/inspecciones)",
   "frecuencia": "Anual",
   "meses": [
    5
   ]
  },
  {
   "linea": "REQUERIDO POR EL ANEXO 6 DS 023-2017 EM",
   "tema": "Primeros auxilios.",
   "horas": 2,
   "modalidad": "VIRTUAL",
   "ente": "EXTERNA",
   "tipo": "TEÓRICO",
   "dirigido": "GES-01 al GES-07 (sensibilización); práctica ampliada para brigadistas/designados",
   "frecuencia": "Anual",
   "meses": [
    2
   ]
  },
  {
   "linea": "REQUERIDO POR EL ANEXO 6 DS 023-2017 EM",
   "tema": "Prevención y protección contra incendios.",
   "horas": 2,
   "modalidad": "VIRTUAL",
   "ente": "EXTERNA",
   "tipo": "TEÓRICO",
   "dirigido": "GES-01 al GES-07 (sensibilización); práctica específica para brigadistas y personal expuesto",
   "frecuencia": "Anual",
   "meses": [
    3
   ]
  },
  {
   "linea": "REQUERIDO POR EL ANEXO 6 DS 023-2017 EM",
   "tema": "Estándares y procedimiento escrito de trabajo seguro por actividades.",
   "horas": 2,
   "modalidad": "VIRTUAL",
   "ente": "EXTERNA",
   "tipo": "TEÓRICO",
   "dirigido": "GES-02 al GES-07 (según actividad, PETS e IPERC)",
   "frecuencia": "Anual",
   "meses": [
    7
   ]
  },
  {
   "linea": "REQUERIDO POR EL ANEXO 6 DS 023-2017 EM",
   "tema": "Higiene ocupacional (agentes físicos, químicos, biológicos), Disposición de residuos sólidos. Control de sustancias peligrosas.",
   "horas": 2,
   "modalidad": "VIRTUAL",
   "ente": "EXTERNA",
   "tipo": "TEÓRICO",
   "dirigido": "GES-01 al GES-07 (según exposición ocupacional y responsabilidad ambiental)",
   "frecuencia": "Anual",
   "meses": [
    6
   ]
  },
  {
   "linea": "REQUERIDO POR EL ANEXO 6 DS 023-2017 EM",
   "tema": "Manejo defensivo y/o transporte de personal.",
   "horas": 4,
   "modalidad": "VIRTUAL",
   "ente": "EXTERNA",
   "tipo": "TEÓRICO",
   "dirigido": "GES-06 (conductores/operadores); GES-02 y otros GES solo si conducen o supervisan transporte",
   "frecuencia": "Anual",
   "meses": [
    6
   ]
  },
  {
   "linea": "REQUERIDO POR EL ANEXO 6 DS 023-2017 EM",
   "tema": "Comité de seguridad y salud ocupacional, Reglamento Interno de Seguridad Y Salud en el Trabajo (difusión del RISST), Programa Anual de Seguridad y Salud en el Trabajo",
   "horas": 3,
   "modalidad": "VIRTUAL",
   "ente": "EXTERNA",
   "tipo": "TEÓRICO",
   "dirigido": "GES-01 al GES-07 (difusión general); miembros del CSST según sus funciones",
   "frecuencia": "Anual",
   "meses": [
    11
   ]
  },
  {
   "linea": "REQUERIDO POR EL ANEXO 6 DS 023-2017 EM",
   "tema": "Riesgos eléctricos.",
   "horas": 3,
   "modalidad": "VIRTUAL",
   "ente": "EXTERNA",
   "tipo": "TEÓRICO",
   "dirigido": "GES-02, GES-03, GES-04 y GES-05; GES-07 si realiza mantenimiento eléctrico (según IPERC)",
   "frecuencia": "Anual",
   "meses": [
    2
   ]
  },
  {
   "linea": "REQUERIDO POR EL ANEXO 6 DS 023-2017 EM",
   "tema": "El uso del equipo de protección personal (EPP)",
   "horas": 2,
   "modalidad": "VIRTUAL",
   "ente": "EXTERNA",
   "tipo": "TEÓRICO",
   "dirigido": "GES-01 al GES-07 (todos los trabajadores; EPP específico según tarea)",
   "frecuencia": "Anual",
   "meses": [
    7
   ]
  },
  {
   "linea": "REQUERIDO POR EL Artículo N°75-DS N°024-2016-EM (de acuerdo a puesto de trabajo y el IPERC línea base)",
   "tema": "Bloqueo de energías peligrosas (Eléctrica, mecánica, hidráulica, neumática y otros)",
   "horas": 1,
   "modalidad": "VIRTUAL",
   "ente": "EXTERNA",
   "tipo": "TEÓRICO",
   "dirigido": "GES-02, GES-03, GES-04, GES-05 y GES-06 (personal que interviene o controla energías peligrosas)",
   "frecuencia": "Anual",
   "meses": [
    8
   ]
  },
  {
   "linea": "REQUERIDO POR EL Artículo N°75-DS N°024-2016-EM (de acuerdo a puesto de trabajo y el IPERC línea base)",
   "tema": "Trabajos en espacios confinados.",
   "horas": 2,
   "modalidad": "VIRTUAL",
   "ente": "EXTERNA",
   "tipo": "TEÓRICO",
   "dirigido": "GES-02, GES-03 y GES-04 (solo personal expuesto/autorizado y supervisión involucrada)",
   "frecuencia": "Anual",
   "meses": [
    11
   ]
  },
  {
   "linea": "REQUERIDO POR EL Artículo N°75-DS N°024-2016-EM (de acuerdo a puesto de trabajo y el IPERC línea base)",
   "tema": "Trabajos en caliente.",
   "horas": 2,
   "modalidad": "VIRTUAL",
   "ente": "EXTERNA",
   "tipo": "TEÓRICO",
   "dirigido": "GES-02, GES-03 y GES-04 (personal que ejecuta, autoriza o supervisa trabajos en caliente)",
   "frecuencia": "Anual",
   "meses": [
    3
   ]
  },
  {
   "linea": "REQUERIDO POR EL Artículo N°75-DS N°024-2016-EM (de acuerdo a puesto de trabajo y el IPERC línea base)",
   "tema": "Uso de la información de la hoja de datos de seguridad de materiales (HDSM -MSDS).",
   "horas": 1,
   "modalidad": "VIRTUAL",
   "ente": "EXTERNA",
   "tipo": "TEÓRICO",
   "dirigido": "GES-02, GES-03, GES-04 y GES-07; GES-01/GES-05/GES-06 si manipulan o supervisan sustancias químicas",
   "frecuencia": "Anual",
   "meses": [
    9
   ]
  },
  {
   "linea": "REQUERIDO POR EL Artículo N°75-DS N°024-2016-EM (de acuerdo a puesto de trabajo y el IPERC línea base)",
   "tema": "Sistemas de izaje.",
   "horas": 2,
   "modalidad": "VIRTUAL",
   "ente": "EXTERNA",
   "tipo": "TEÓRICO",
   "dirigido": "GES-02, GES-03, GES-04 y GES-05 (personal involucrado en maniobras de izaje)",
   "frecuencia": "Anual",
   "meses": [
    10
   ]
  },
  {
   "linea": "REQUERIDO POR EL Artículo N°75-DS N°024-2016-EM (de acuerdo a puesto de trabajo y el IPERC línea base)",
   "tema": "Seguridad con herramientas manuales, eléctricas y de poder",
   "horas": 1,
   "modalidad": "VIRTUAL",
   "ente": "EXTERNA",
   "tipo": "TEÓRICO",
   "dirigido": "GES-02 al GES-07 (según herramientas utilizadas); GES-01 si utiliza herramientas",
   "frecuencia": "Anual",
   "meses": [
    10
   ]
  },
  {
   "linea": "BRIGADA DE EMERGENCIAS",
   "tema": "Primeros auxilios, reanimación cardiopulmonar (RCP) y atención de emergencias médicas.",
   "horas": 8,
   "modalidad": "PRESENCIAL",
   "ente": "EXTERNA",
   "tipo": "TEÓRICO Y PRÁCTICO",
   "dirigido": "Brigadistas designados (todos los GES según conformación de brigadas)",
   "frecuencia": "Anual",
   "meses": [
    3
   ]
  },
  {
   "linea": "BRIGADA DE EMERGENCIAS",
   "tema": "Prevención, control y combate de incendios.",
   "horas": 8,
   "modalidad": "PRESENCIAL",
   "ente": "EXTERNA",
   "tipo": "TEÓRICO Y PRÁCTICO",
   "dirigido": "Brigadistas designados (todos los GES según conformación de brigadas)",
   "frecuencia": "Anual",
   "meses": [
    5
   ]
  },
  {
   "linea": "BRIGADA DE EMERGENCIAS",
   "tema": "Técnicas de evacuación, búsqueda y rescate básico de personas",
   "horas": 8,
   "modalidad": "PRESENCIAL",
   "ente": "EXTERNA",
   "tipo": "TEÓRICO Y PRÁCTICO",
   "dirigido": "Brigadistas designados (todos los GES según conformación de brigadas)",
   "frecuencia": "Anual",
   "meses": [
    7
   ]
  },
  {
   "linea": "BRIGADA DE EMERGENCIAS",
   "tema": "Identificación de materiales peligrosos (MATPEL), reconocimiento de riesgos y respuesta ante emergencias por derrames.",
   "horas": 8,
   "modalidad": "PRESENCIAL",
   "ente": "EXTERNA",
   "tipo": "TEÓRICO Y PRÁCTICO",
   "dirigido": "Brigadistas designados (todos los GES según conformación de brigadas)",
   "frecuencia": "Anual",
   "meses": [
    9
   ]
  },
  {
   "linea": "COMITÉ DE SST",
   "tema": "Funciones y gestión del comité de seguridad y salud en el trabajo.",
   "horas": 2,
   "modalidad": "VIRTUAL",
   "ente": "INTERNA",
   "tipo": "TEÓRICO",
   "dirigido": "Miembros titulares y suplentes del CSST (trabajadores de los GES que integran el comité)",
   "frecuencia": "Anual",
   "meses": [
    11
   ]
  },
  {
   "linea": "COMITÉ DE SST",
   "tema": "Inspecciones de seguridad y salud en el trabajo e identificación de condiciones y actos subestándares.",
   "horas": 2,
   "modalidad": "VIRTUAL",
   "ente": "INTERNA",
   "tipo": "TEÓRICO",
   "dirigido": "Miembros titulares y suplentes del CSST (trabajadores de los GES que integran el comité)",
   "frecuencia": "Anual",
   "meses": [
    8
   ]
  },
  {
   "linea": "COMITÉ DE SST",
   "tema": "Auditoría, fiscalización e inspección de seguridad, salud ocupacional y medio ambiente.",
   "horas": 2,
   "modalidad": "VIRTUAL",
   "ente": "INTERNA",
   "tipo": "TEÓRICO",
   "dirigido": "Miembros del CSST y personal HSE/SIG designado",
   "frecuencia": "Anual",
   "meses": [
    5
   ]
  },
  {
   "linea": "COMITÉ DE SST",
   "tema": "Notificación, investigación y reporte de incidentes, incidentes peligrosos, accidentes de trabajo e incidentes ambientales.",
   "horas": 2,
   "modalidad": "VIRTUAL",
   "ente": "INTERNA",
   "tipo": "TEÓRICO",
   "dirigido": "Miembros del CSST; investigación según rol y responsabilidad",
   "frecuencia": "Anual",
   "meses": [
    1
   ]
  },
  {
   "linea": "MEDIO AMBIENTE",
   "tema": "Sistema de gestión Ambiental y Marco Legal Ambiental",
   "horas": 2,
   "modalidad": "VIRTUAL",
   "ente": "EXTERNA",
   "tipo": "TEÓRICO",
   "dirigido": "GES 02",
   "frecuencia": "Anual",
   "meses": [
    10
   ]
  },
  {
   "linea": "MEDIO AMBIENTE",
   "tema": "Economía circular y aprovechamiento sostenible de recursos en actividades industriales y mineras.",
   "horas": 2,
   "modalidad": "VIRTUAL",
   "ente": "EXTERNA",
   "tipo": "TEÓRICO",
   "dirigido": "GES-01 al GES-07 (todos los trabajadores; aplicación según actividad)",
   "frecuencia": "Anual",
   "meses": [
    6
   ]
  },
  {
   "linea": "MEDIO AMBIENTE",
   "tema": "Huella de carbono y el cambio Climático",
   "horas": 2,
   "modalidad": "VIRTUAL",
   "ente": "EXTERNA",
   "tipo": "TEÓRICO",
   "dirigido": "GES-01 al GES-07 (todos los trabajadores)",
   "frecuencia": "Anual",
   "meses": [
    4
   ]
  },
  {
   "linea": "MEDIO AMBIENTE",
   "tema": "Manejo y disposición de los residuos solidos considerando las etapas y procesos del plan establecido para dicho fin.",
   "horas": 2,
   "modalidad": "VIRTUAL",
   "ente": "EXTERNA",
   "tipo": "TEÓRICO",
   "dirigido": "GES-01 al GES-07 (todos los trabajadores; segregación según residuos generados)",
   "frecuencia": "Anual",
   "meses": [
    2
   ]
  }
 ],
 "ges": [
  {
   "codigo": "GES-01",
   "nombre": "Personal administrativo y soporte corporativo",
   "criterio": "Personal administrativo y puestos de soporte que desarrollan labores principalmente de oficina: administración, gerencia, finanzas, contabilidad, legal, GTH, planeamiento, proyectos, TI y control interno.",
   "temas": "Ergonomía, riesgos psicosociales, evacuación, incendio, primeros auxilios básicos, gestión ambiental, orden y limpieza; riesgos de oficina y desplazamientos ocasionales a campo.",
   "trabajadores": 190,
   "horas": 30
  },
  {
   "codigo": "GES-02",
   "nombre": "Supervisión, línea de mando y gestión HSE/SIG",
   "criterio": "Gerentes, jefaturas, residentes, supervisores, líderes de servicio, asistentes de supervisión, calidad, HSE, Salud Ocupacional y SIG.",
   "temas": "Liderazgo, gestión SST, IPERC, inspecciones, investigación de incidentes, supervisión de tareas críticas, permisos, respuesta a emergencias y control operacional.",
   "trabajadores": 72,
   "horas": 59
  },
  {
   "codigo": "GES-03",
   "nombre": "Mantenimiento mecánico y actividades operativas de planta",
   "criterio": "Mecánicos, ayudantes, oficiales, líderes mecánicos, personal de mantenimiento y operadores de equipos/procesos de mantenimiento de planta.",
   "temas": "Energías peligrosas/LOTO, herramientas, riesgos mecánicos, espacios confinados cuando aplique, altura, izaje cuando participe, EPP, sustancias químicas y procedimientos de mantenimiento.",
   "trabajadores": 132,
   "horas": 48
  },
  {
   "codigo": "GES-04",
   "nombre": "Fabricación, soldadura, trabajos en caliente y andamios",
   "criterio": "Soldadores, mecánicos soldadores, torchadores, armadores, andamieros, operarios de andamios y personal de fabricación/pintura.",
   "temas": "Trabajos en caliente, gases y humos, radiación, incendio, trabajo en altura, andamios, herramientas, EPP, izaje y control de sustancias peligrosas.",
   "trabajadores": 60,
   "horas": 48
  },
  {
   "codigo": "GES-05",
   "nombre": "Izaje, rigging y operación de equipos de elevación",
   "criterio": "Riggers, operadores de puente grúa, camión grúa, montacargas y personal que participa directamente en maniobras de izaje.",
   "temas": "Planes y sistemas de izaje, aparejos, señalización, estabilidad/capacidad, inspección de accesorios, zonas de exclusión, comunicación y operación segura.",
   "trabajadores": 9,
   "horas": 43
  },
  {
   "codigo": "GES-06",
   "nombre": "Transporte, conducción y mantenimiento de flota",
   "criterio": "Conductores, operadores de camión grúa/montacargas asignados a transporte, operadores múltiples y personal de mantenimiento/inspección de flota.",
   "temas": "Manejo defensivo, fatiga, seguridad vial, inspección preuso, transporte de personal/carga, maniobras, puntos ciegos, emergencias vehiculares y mantenimiento seguro.",
   "trabajadores": 54,
   "horas": 38
  },
  {
   "codigo": "GES-07",
   "nombre": "Talleres, almacenes, logística y servicios de apoyo",
   "criterio": "Personal de almacén, cadena de suministro, taller, logística, vigilancia, limpieza y servicios de apoyo no clasificado en los grupos anteriores.",
   "temas": "Manipulación y almacenamiento, tránsito interno, cargas manuales, orden y limpieza, herramientas según uso, sustancias químicas, residuos, incendio y EPP.",
   "trabajadores": 29,
   "horas": 37
  }
 ]
};
