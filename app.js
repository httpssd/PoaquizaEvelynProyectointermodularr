const clases = {
  A: { inicio: "0.0.0.0", fin: "126.255.255.255", min: 1, max: 126 },
  B: { inicio: "128.0.0.0", fin: "191.255.255.255", min: 128, max: 191 },
  C: { inicio: "192.0.0.0", fin: "223.255.255.255", min: 192, max: 223 }
};

const octetos = ["o1", "o2", "o3", "o4"].map(id => document.getElementById(id));
const cantidad = document.getElementById("cantidad");
const validarBtn = document.getElementById("validar");
const generarBtn = document.getElementById("generar");
const borrarBtn = document.getElementById("borrar");
const salirBtn = document.getElementById("salir");

let claseSeleccionada = null;
let ipValidada = false;

document.querySelectorAll("input[name='clase']").forEach(radio => {
  radio.addEventListener("change", () => seleccionarClase(radio.value));
});

octetos.forEach((input, index) => {
  permitirSoloNumeros(input);

  input.addEventListener("input", () => {
    ipValidada = false;
    generarBtn.disabled = true;

    if (input.value.length > 3) {
      input.value = input.value.slice(0, 3);
    }

    if (input.value.length === 3) {
      const numero = Number(input.value);

      if (numero > 255) {
        mostrarAviso(`Octeto ${index + 1}: el valor máximo permitido es 255.`);
        input.value = "";
        input.focus();
        return;
      }

      if (index < octetos.length - 1) {
        octetos[index + 1].focus();
      }
    }
  });

  input.addEventListener("blur", () => {
    const valor = input.value.trim();

    if (valor !== "" && Number(valor) > 255) {
      mostrarAviso(`Octeto ${index + 1}: escriba un número entre 0 y 255.`);
      input.value = "";
      setTimeout(() => input.focus(), 0);
    }
  });
});

permitirSoloNumeros(cantidad);

validarBtn.addEventListener("click", validarIP);
generarBtn.addEventListener("click", generarSubredes);
borrarBtn.addEventListener("click", limpiarTodo);
salirBtn.addEventListener("click", () => {
  mostrarAviso("Gracias por utilizar el verificador de direcciones IP.");
});

function seleccionarClase(clase) {
  claseSeleccionada = clase;
  ipValidada = false;

  document.getElementById("rangoInicial").value = clases[clase].inicio;
  document.getElementById("rangoFinal").value = clases[clase].fin;

  octetos.forEach(input => {
    input.disabled = false;
    input.value = "";
  });

  cantidad.value = "";
  cantidad.disabled = true;
  validarBtn.disabled = false;
  generarBtn.disabled = true;
  borrarBtn.disabled = false;

  limpiarListas();
  octetos[0].focus();
}

function permitirSoloNumeros(input) {
  input.addEventListener("keydown", e => {
    const teclasPermitidas = ["Backspace", "Delete", "Tab", "ArrowLeft", "ArrowRight", "Home", "End"];

    if (teclasPermitidas.includes(e.key)) return;

    if (!/^[0-9]$/.test(e.key)) {
      e.preventDefault();
      mostrarAviso("Este campo solo acepta números.");
    }
  });

  input.addEventListener("paste", e => {
    const texto = (e.clipboardData || window.clipboardData).getData("text").trim();

    if (!/^[0-9]+$/.test(texto)) {
      e.preventDefault();
      mostrarAviso("Solo puede pegar valores numéricos.");
      return;
    }

    if (input.classList.contains("octeto") && Number(texto) > 255) {
      e.preventDefault();
      mostrarAviso("El número pegado supera el límite de un octeto.");
      input.value = "";
      input.focus();
    }
  });
}

function validarIP() {
  if (!claseSeleccionada) {
    mostrarAviso("Seleccione una clase antes de validar la dirección IP.");
    return;
  }

  const nums = [];

  for (let i = 0; i < octetos.length; i++) {
    const valor = octetos[i].value.trim();

    if (valor === "") {
      mostrarAviso(`Complete el octeto ${i + 1} para continuar.`);
      octetos[i].focus();
      return;
    }

    const numero = Number(valor);

    if (numero < 0 || numero > 255) {
      mostrarAviso(`Octeto ${i + 1} fuera de rango. Use valores de 0 a 255.`);
      octetos[i].value = "";
      octetos[i].focus();
      return;
    }

    nums.push(numero);
  }

  const clase = clases[claseSeleccionada];

  if (nums[0] < clase.min || nums[0] > clase.max) {
    mostrarAviso(`Para Clase ${claseSeleccionada}, el primer octeto debe estar entre ${clase.min} y ${clase.max}.`);
    octetos[0].value = "";
    octetos[0].focus();
    return;
  }

  mostrarAviso("Dirección IP validada. Ahora ingrese cuántas IP desea generar.");

  ipValidada = true;

  octetos.forEach(input => {
    input.disabled = true;
  });

  document.querySelectorAll("input[name='clase']").forEach(radio => {
    radio.disabled = true;
  });

  cantidad.disabled = false;
  validarBtn.disabled = true;
  generarBtn.disabled = false;
  borrarBtn.disabled = false;
  cantidad.focus();
}

function generarSubredes() {
  if (!ipValidada) {
    mostrarAviso("Primero valide la dirección IP ingresada.");
    return;
  }

  const numSub = Number(cantidad.value);

  if (!cantidad.value || numSub <= 0) {
    mostrarAviso("Ingrese una cantidad válida de IP a generar.");
    cantidad.value = "";
    cantidad.focus();
    return;
  }

  limpiarListas();

  let [a1, a2, a3, a4] = octetos.map(input => Number(input.value));

  let pot = 0;
  while ((Math.pow(2, pot) - 2) < numSub) {
    pot++;
  }

  let bitsHost = 8 - pot;
  let salto = 0;

  while (bitsHost <= 7) {
    salto += Math.pow(2, bitsHost);
    bitsHost++;
  }

  const tamBloque = 256 - salto;
  const mascara = `255.255.255.${salto}`;

  for (let c = 1; c <= numSub; c++) {
    if (a4 + tamBloque > 255) {
      a4 = 0;
      a3++;
    }

    if (a3 > 255) {
      a3 = 0;
      a2++;
    }

    if (a2 > 255) {
      a2 = 0;
      a1++;
    }

    agregarLinea("listaRed", c);
    agregarLinea("listaDireccion", `${a1}.${a2}.${a3}.${a4}`);
    agregarLinea("listaPrimera", `${a1}.${a2}.${a3}.${a4 + 1}`);
    agregarLinea("listaUltima", `${a1}.${a2}.${a3}.${a4 + tamBloque - 2}`);
    agregarLinea("listaBroadcast", `${a1}.${a2}.${a3}.${a4 + tamBloque - 1}`);
    agregarLinea("listaMascara", mascara);
    agregarLinea("listaSalto", tamBloque);
    agregarLinea("listaPuerta", `${a1}.${a2}.${a3}.${a4 + 1}`);

    a4 += tamBloque;
  }

  mostrarAviso("Cálculo finalizado correctamente.");

  generarBtn.disabled = true;
  cantidad.disabled = true;
}

function agregarLinea(id, texto) {
  const area = document.getElementById(id);
  if (area) area.value += texto + "\n";
}

function limpiarListas() {
  [
    "listaRed", "listaDireccion", "listaPrimera", "listaUltima",
    "listaBroadcast", "listaMascara", "listaSalto", "listaPuerta"
  ].forEach(id => {
    const area = document.getElementById(id);
    if (area) area.value = "";
  });
}

function limpiarTodo() {
  claseSeleccionada = null;
  ipValidada = false;

  document.querySelectorAll("input[name='clase']").forEach(radio => {
    radio.checked = false;
    radio.disabled = false;
  });

  document.getElementById("rangoInicial").value = "";
  document.getElementById("rangoFinal").value = "";

  octetos.forEach(input => {
    input.value = "";
    input.disabled = true;
  });

  cantidad.value = "";
  cantidad.disabled = true;

  validarBtn.disabled = true;
  generarBtn.disabled = true;
  borrarBtn.disabled = true;

  limpiarListas();
}

function mostrarAviso(mensaje) {
  alert(mensaje);
}
