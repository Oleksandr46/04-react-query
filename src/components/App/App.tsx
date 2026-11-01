import toast, { Toaster } from "react-hot-toast";
import SearchBar from "../SearchBar/SearchBar";
import { fetchMovies } from "../../services/movieService";
import { useEffect, useState } from "react";
import type { Movie } from "../../types/movie";
import MovieGrid from "../MovieGrid/MovieGrid";
import ErrorMessage from "../ErrorMessage/ErrorMessage";
import Loader from "../Loader/Loader";
import MovieModal from "../MovieModal/MovieModal";
import Pagination from "../ReactPaginate/ReactPaginate";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

export default function App() {
  const [query, setQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectMovie, setSelectMovie] = useState<Movie | null>(null);

  const { data, isLoading, isFetching, isError, isSuccess } = useQuery({
    queryKey: ["movies", query, currentPage],
    queryFn: () => fetchMovies(query, currentPage),
    enabled: query !== "",
    placeholderData: keepPreviousData,
  });
  console.log("data:", data);
  console.log("isLoading:", isLoading);
  console.log("isFetching:", isFetching);
  console.log("isError:", isError);
  useEffect(() => {
    if (isSuccess && data?.results.length === 0) {
      toast.error("No movies found for your request.");
    }
  }, [isSuccess, data]);

  const totalPages = data?.total_pages ?? 0;

  const handleSearch = (query: string) => {
    setQuery(query);
    setCurrentPage(1);
  };
  const handleSelect = (movie: Movie) => {
    setSelectMovie(movie);
  };
  const closeModal = () => {
    setSelectMovie(null);
  };

  return (
    <>
      <Toaster />
      <SearchBar onSubmit={handleSearch} />
      {isError && <ErrorMessage />}
      {isFetching && <Loader />}
      {/* <p>Movies received: {data?.results.length ?? 0}</p> */}
      {!isLoading && !isError && data && data.results.length > 0 && (
        <MovieGrid movies={data.results} onSelect={handleSelect} />
      )}
      {selectMovie && <MovieModal movie={selectMovie} onClose={closeModal} />}
      {isSuccess && totalPages > 1 && (
        <Pagination
          totalPages={totalPages}
          currentPage={currentPage}
          onPageChange={setCurrentPage}
        />
      )}
    </>
  );
}
