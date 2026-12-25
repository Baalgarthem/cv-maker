Quiero que corrijas la lógica visual del CV tipo mapa conceptual, especialmente el sistema de líneas y conectores. Mantén el diseño general, pero aplica estas reglas de forma consistente en todas las secciones.

El CV tiene un eje vertical central. Los elementos de la columna derecha crecen visualmente hacia la derecha y los de la columna izquierda deben comportarse como su reflejo horizontal.

* Elimina las líneas azules decorativas redundantes. Una línea debe existir únicamente cuando representa una conexión real dentro de la jerarquía.
* El eje vertical central sí debe mantenerse.
* La pequeña línea horizontal que conecta cada encabezado principal con el eje central también debe mantenerse.
* No combines `bullet points` tradicionales con el sistema de árbol. Todo el contenido jerárquico debe utilizar exclusivamente conectores tipo `tree map`.
* Cuando un árbol se desarrolla verticalmente hacia abajo, no agregues una segunda línea azul paralela junto al contenido. El propio tronco y sus ramificaciones ya representan la jerarquía.
* Evita especialmente el efecto actual donde aparece una línea azul vertical adicional al extremo de cada bloque. Es redundante y debe eliminarse.

La columna izquierda debe ser un espejo estructural de la derecha. Esto afecta tanto la alineación del texto como la posición de los conectores.

En la columna derecha, la estructura puede representarse así:

```text
│
├── Elemento
├── Elemento
└── Elemento
```

En la columna izquierda debe invertirse horizontalmente:

```text
             │
Elemento ────┤
Elemento ────┤
Elemento ────┘
```

Esto significa que, en la izquierda:

* El tronco vertical del `tree map` debe estar situado a la derecha del contenido.
* Las ramas deben salir desde el texto hacia la derecha, en dirección al tronco.
* Los símbolos, nodos, terminaciones y conectores deben aparecer del lado derecho del elemento.
* El texto debe alinearse hacia la derecha.
* Las fechas o metadatos deben aparecer antes del contenido principal cuando corresponda.
* Ningún símbolo de árbol debe quedar después del tronco o pegado al borde exterior del bloque.

Corrige especialmente `Experiencia profesional`. Actualmente algunos símbolos del árbol aparecen en el extremo derecho sin formar correctamente parte de la estructura. La jerarquía correcta debe ser conceptualmente:

```text
Fecha → Empresa ──┐
                  │
Descripción ──────┤
Descripción ──────┤
Descripción ──────┘
```

No quiero algo equivalente a:

```text
Fecha → Empresa        │
• Descripción          │
• Descripción          │
• Descripción          │
```

La primera estructura representa un árbol. La segunda solamente combina una lista con una línea decorativa y debe evitarse.

Aplica exactamente la misma lógica de inversión a `Formación académica`, `Cursos y formación` y cualquier otra sección situada a la izquierda.

El principio general debe ser este:

**Cada sección debe tener un único sistema visual de jerarquía. Si el `tree map` ya comunica la relación mediante tronco y ramas, no agregues bullets, barras verticales, bordes o líneas azules adicionales para representar la misma relación. En la columna izquierda, todo el árbol debe reflejarse horizontalmente respecto de la columna derecha.**

No cambies colores, tipografía, contenido ni estructura general del CV. Corrige únicamente la lógica de alineación, conectores, árboles y líneas redundantes.

Además necesito que al terminar mi solicitud anterior reviseslos módulos, necesito que revises módulo por módulo del programa en busca de cercas\etiquetas de apertura y cierre mal colocadas y las corrijas. Asegurando así la cálidad del código.

También necesito que te asegures de revisar el cómo se están empaquetando y construyendo los archivos msi y exe del programa ya que actualmente los .exe no funcionan.
