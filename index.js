//import axios from './axios';

//Nuestra url dentro de una constante
const url = './data/productos.json';

// Obtener los productos del localstorage
let carrito = JSON.parse(sessionStorage.getItem('carrito')) || [];

//Función para obtener prodcutos del localstorage
function guardarDataSessionStorage(){
    sessionStorage.setItem("carrito",JSON.stringify(carrito));
}

//Declaramos nuestra función para obtener nuestra data del JSON
async function obtenerData(datos) {
  try {
    const response = await fetch(datos);

    if(!response.ok){
        throw new Error(`Ha ocurrido un error en la petición: ${response.status} ${response.statusText}`)
    }
    const data = await response.json();

    return data;

  } catch (error) {
    console.error('Ha ocurrido un error al obtener los productos:', error);
  }
}

async function renderProductos(){
    const productos = await obtenerData(url);
    const listAlbums = document.getElementById('album-list');
    listAlbums.innerHTML = '';

    productos.forEach((producto) => {
      const itemAlbum = document.createElement('li');
      itemAlbum.innerHTML = `
        <div class="productos card m-3 p-2 d-flex justify-content-center" id="${producto.id}" style="width: 18rem; height: 22rem;">
          <img src="${producto.cardimg}" class="card-img-top" alt="${producto.name}" style="width: 14rem; height: 12rem; object-fit: cover;"/>
          <div class="card-body">
            <span id="${producto.id}" class="card-title">${producto.name}</span>
            <p class="precio card-text">$ ${producto.price}</p>

            <button class="btnComprar btn btn-primary"
              data-id="${producto.id}"
              data-nombre="${producto.name}"
              data-precio="${producto.price}"
              data-descripcion="${producto.descripcion}">
              Comprar
            </button>

            <button class="btn btn-info"
              data-nombre="${producto.name}"
              data-descripcion="${producto.descripcion}">
              Ver descripcion
            </button>
          </div>
        </div>
      `;

      listAlbums.append(itemAlbum);
    });

}

//AGREGAR AL CARRITO
const agregarAlCarrito = (event) => {
    //BOTÓN DE CADA CARD
    const boton = event.target;

    const idProducto = Number(boton.dataset.id);

    const productoExistente = carrito.find(item => item.id === idProducto);

    if (productoExistente) {
        productoExistente.cantidad += 1;
    } else {
        const nuevoProducto = {
            id: idProducto,
            title: boton.dataset.nombre,
            price: Number(boton.dataset.precio),
            cantidad: 1
        };
        carrito.push(nuevoProducto);
    }

    Swal.fire({
        icon: "success",
        title: "Producto agregado",
        text: `${boton.dataset.nombre} se agregó al carrito`,
        timer: 1500,
        showConfirmButton: false
    });

    guardarDataSessionStorage();
    renderCarrito();
}   

const verDescription = (event) => {
    const boton = event.target;
    const descripcionCompleta = boton.dataset.descripcion;

    const palabras = descripcionCompleta.split(' ');
    const descripcionResumida =
        palabras.length > 20
            ? palabras.slice(0, 50).join(' ') 
            : descripcionCompleta;

    Swal.fire({
        icon: "info",
        title: boton.dataset.nombre,
        text: descripcionResumida,
        confirmButtonText: "Cerrar"
    });

}

//RENDER DEL CARRITO
const renderCarrito = () => {
    //SELECIONAMOS NUESTROS CONTENEDORES
    const cartItem = document.getElementById('cart-items');
    const cardTotal = document.getElementById('cart-total');

    cartItem.innerHTML = '';
    let total = 0;

    carrito.forEach(item => {
        const li = document.createElement('li');
        li.textContent = `${item.title} x${item.cantidad} - $${(item.price * item.cantidad).toFixed(2)}`;
        cartItem.append(li);

        total += item.price * item.cantidad;
    });

    cardTotal.textContent = total.toFixed(2);
}

const vaciarCarrito = () => {
    if (carrito.length === 0) return;

    Swal.fire({
        title: "¿Vaciar carrito?",
        text: "Se eliminarán todos los productos",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Sí, vaciar",
        cancelButtonText: "Cancelar"
    }).then((result) => {
        if (result.isConfirmed) {
            carrito = [];
            guardarDataSessionStorage();
            renderCarrito();

            Swal.fire({
                icon: "success",
                title: "Carrito vacío",
                timer: 1000,
                showConfirmButton: false
            });
        }
    });
};

//confirmar compra
const comprar = () => {
    if (carrito.length === 0) {
        Swal.fire({
            icon: "info",
            title: "Carrito vacío",
            text: "Agregá productos antes de comprar"
        });
        return;
    }

    // Calcular total del carrito
    let total = carrito.reduce((acc, item) => acc + item.price * item.cantidad, 0);

    Swal.fire({
        title: "Finalizar compra",
        html: `
          <p>Total de la compra: <strong>$${total.toFixed(2)}</strong></p>

          <input id="swal-nombre" class="swal2-input" placeholder="Tu nombre">
          <input id="swal-telefono" class="swal2-input" placeholder="Teléfono">
          <input id="swal-direccion" class="swal2-input" placeholder="Dirección">

          <select id="swal-pago" class="swal2-input">
            <option value="" disabled selected>Método de pago</option>
            <option value="Efectivo">Efectivo (10% OFF)</option>
            <option value="Tarjeta">Tarjeta</option>
            <option value="Transferencia">Transferencia</option>
          </select>
        `,
        focusConfirm: false,
        confirmButtonText: "Finalizar compra",
        preConfirm: () => {
            const nombre = document.getElementById("swal-nombre").value.trim();
            const telefono = document.getElementById("swal-telefono").value.trim();
            const direccion = document.getElementById("swal-direccion").value.trim();
            const pago = document.getElementById("swal-pago").value;

            if (!nombre || !telefono || !direccion || !pago) {
                Swal.showValidationMessage("Por favor completá todos los campos.");
                return false;
            }

            return { nombre, telefono, direccion, pago };
        }
    }).then((result) => {
        if (result.isConfirmed) {
            let { nombre, direccion, pago } = result.value;

            // Aplicar descuento solo si elige efectivo
            let totalFinal = total;
            if (pago === "Efectivo") {
                totalFinal = total * 0.90;  // 10% OFF
            }

            Swal.fire({
                icon: "success",
                title: `¡Gracias por elegirnos, ${nombre}!`,
                html: `
                    <p>Te enviamos tu pedido a:</p>
                    <strong>${direccion}</strong>
                    <br><br>
                    <p>Método de pago: <strong>${pago}</strong></p>
                    <p>Total final: <strong>$${totalFinal.toFixed(2)}</strong></p>
                `,
                confirmButtonText: "Aceptar"
            });

            carrito = [];
            guardarDataSessionStorage();
            renderCarrito();
        }
    });
};



//animacion con scrollReavel
var slideUp = {
    distance: '150%',
    origin: 'bottom',
    opacity: null
};

//puerta de entrada a la app
const init = () => {

    renderProductos();
    renderCarrito();

    const btnVaciar = document.getElementById('btn-vaciar');
    const btnComprar = document.getElementById('btnComprar');

    if (btnVaciar) {
        btnVaciar.addEventListener('click', vaciarCarrito);
    }

    if (btnComprar) {
        btnComprar.addEventListener('click', comprar);
    }

document.addEventListener('click', (e) => {

    if (e.target.classList.contains('btnComprar')) {
        agregarAlCarrito(e);
    }

    if (e.target.classList.contains('btn-info')) {
        verDescription(e);
    }

});

ScrollReveal().reveal('.contenedor', slideUp);

}

init();