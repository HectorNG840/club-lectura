const formatLibro = ({ id, volumeInfo = {} }) => {
  const {
    title = 'Título desconocido',
    authors = ['Autor desconocido'],
    imageLinks = {},
    description = 'Sin sinopsis disponible.'
  } = volumeInfo;

  const portada = imageLinks.thumbnail
    ? imageLinks.thumbnail.replace('http://', 'https://')
    : null;

  return {
    google_books_id: id,
    libro_titulo: title,
    libro_autor: authors.join(', '),
    libro_portada: portada,
    libro_sinopsis: description
  };
};

const buscarLibros = async (req, res) => {
  const { q } = req.query;

  if (!q || q.trim().length < 2) {
    return res.status(400).json({ message: 'Introduce al menos 2 caracteres para buscar' });
  }

  try {
    const url = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(q)}&maxResults=10&langRestrict=es&key=${process.env.GOOGLE_BOOKS_API_KEY}`;
    const response = await fetch(url);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Google Books status:', response.status, errorText);
      return res.status(502).json({ message: 'Error al consultar la API de Google Books' });
    }

    const { items = [] } = await response.json();
    const libros = items.map(formatLibro);

    res.json(libros);
  } catch (error) {
    console.error('Error en buscarLibros:', error);
    res.status(500).json({ message: 'Error interno al buscar libros' });
  }
};

module.exports = { buscarLibros };