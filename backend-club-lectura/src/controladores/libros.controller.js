const formatLibro = ({ id, volumeInfo = {} }) => {
  const {
    title = 'Título desconocido',
    authors = ['Autor desconocido'],
    imageLinks = {},
    description = 'Sin sinopsis disponible.',
  } = volumeInfo;

  const portada = imageLinks.thumbnail ? imageLinks.thumbnail.replace('http://', 'https://') : null;

  return {
    google_books_id: id,
    libro_titulo: title,
    libro_autor: authors.join(', '),
    libro_portada: portada,
    libro_sinopsis: description,
  };
};

const ES_ISBN_REGEX = /^\d{10}(\d{3})?$/;

const formatearBusquedaGeneral = (q) => {
  const texto = q?.trim();
  if (!texto) return null;

  const soloDigitos = texto.replace(/[-\s]/g, '');
  return ES_ISBN_REGEX.test(soloDigitos) ? `isbn:${soloDigitos}` : texto;
};

const construirQuery = ({ q, titulo, autor, isbn }) => {
  const isbnLimpio = isbn?.replace(/[-\s]/g, '');

  const partes = [
    isbnLimpio ? `isbn:${isbnLimpio}` : formatearBusquedaGeneral(q),
    titulo?.trim() ? `intitle:${titulo.trim()}` : null,
    autor?.trim() ? `inauthor:${autor.trim()}` : null,
  ];

  return partes.filter(Boolean).join('+');
};

const limpiarPortada = (imageLinks) => {
  const rawUrl = imageLinks?.thumbnail || imageLinks?.smallThumbnail;
  if (!rawUrl) return null;

  return rawUrl.replace(/^http:\/\//i, 'https://').replace('&edge=curl', '');
};

const normalizarLibro = (item) => {
  const info = item.volumeInfo ?? {};

  return {
    google_books_id: item.id,
    libro_titulo: info.title ?? 'Sin título',
    libro_autor: info.authors?.join(', ') ?? 'Autor desconocido',
    libro_portada: limpiarPortada(info.imageLinks),
    libro_sinopsis: info.description ?? '',
    anio_publicacion: info.publishedDate?.slice(0, 4) ?? null,
    editorial: info.publisher ?? null,
    paginas: info.pageCount ?? null,
    idioma: info.language ?? null,
    categorias: info.categories ?? [],
  };
};

const puntuarLibro = (libro) => (libro.libro_portada ? 2 : 0) + (libro.libro_sinopsis ? 1 : 0);

const construirUrlGoogleBooks = (query, idioma = 'es') => {
  const params = new URLSearchParams({
    q: query,
    printType: 'books',
    maxResults: '12',
    orderBy: 'relevance',
  });

  if (idioma !== 'todos') {
    params.append('langRestrict', idioma);
  }

  if (process.env.GOOGLE_BOOKS_API_KEY) {
    params.append('key', process.env.GOOGLE_BOOKS_API_KEY);
  }

  return `https://www.googleapis.com/books/v1/volumes?${params.toString()}`;
};

const obtenerItemsGoogleBooks = async (url) => {
  const response = await fetch(url);
  if (!response.ok) {
    const err = new Error('Error al consultar Google Books API');
    err.status = 502;
    throw err;
  }

  const data = await response.json();
  return data.items ?? [];
};

const compararPorPuntuacion = (a, b) => puntuarLibro(b) - puntuarLibro(a);

const buscarLibros = async (req, res) => {
  const query = construirQuery(req.query);
  if (!query) {
    return res.status(400).json({
      message: 'Debes indicar al menos un criterio de búsqueda (q, titulo, autor o isbn).',
    });
  }

  try {
    const url = construirUrlGoogleBooks(query, req.query.idioma);
    const items = await obtenerItemsGoogleBooks(url);
    const libros = items.map(normalizarLibro).sort(compararPorPuntuacion);

    return res.json(libros);
  } catch (error) {
    console.error('Error en buscarLibros:', error);
    return res.status(error.status ?? 500).json({ message: 'Error al buscar libros' });
  }
};

module.exports = { buscarLibros };
