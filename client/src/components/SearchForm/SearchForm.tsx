import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import type { SearchMode, SearchSuggestion } from '../../types/compound';
import { SEARCH_SUGGESTIONS } from '../../utils/constants';

interface SearchFormProps {
  initialQuery: string;
  initialMode: SearchMode;
  isLoading: boolean;
  onSearch: (query: string, mode: SearchMode) => void;
}

interface ModeOption {
  value: SearchMode;
  label: string;
  placeholder: string;
}

const MODE_OPTIONS: ModeOption[] = [
  {
    value: 'name',
    label: 'Por nombre',
    placeholder: 'Escribe un nombre en inglés, por ejemplo caffeine',
  },
  {
    value: 'formula',
    label: 'Por fórmula',
    placeholder: 'Escribe una fórmula, por ejemplo C8H10N4O2',
  },
];

function SearchForm({
  initialQuery,
  initialMode,
  isLoading,
  onSearch,
}: SearchFormProps) {
  const [query, setQuery] = useState<string>(initialQuery);
  const [mode, setMode] = useState<SearchMode>(initialMode);

  const currentOption =
    MODE_OPTIONS.find((option) => option.value === mode) ?? MODE_OPTIONS[0];

  const handleQueryChange = (event: ChangeEvent<HTMLInputElement>): void => {
    setQuery(event.target.value);
  };

  const handleModeChange = (event: ChangeEvent<HTMLInputElement>): void => {
    setMode(event.target.value as SearchMode);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const trimmedQuery = query.trim();

    if (trimmedQuery) {
      onSearch(trimmedQuery, mode);
    }
  };

  const handleSuggestionClick = (suggestion: SearchSuggestion): void => {
    setQuery(suggestion.query);
    setMode(suggestion.mode);
    onSearch(suggestion.query, suggestion.mode);
  };

  return (
    <div className="search">
      <form className="search-form" onSubmit={handleSubmit} role="search">
        <fieldset className="search-form__modes">
          <legend className="visually-hidden">Tipo de búsqueda</legend>
          {MODE_OPTIONS.map((option) => (
            <label className="search-form__mode" key={option.value}>
              <input
                className="search-form__mode-input visually-hidden"
                type="radio"
                name="mode"
                value={option.value}
                checked={mode === option.value}
                onChange={handleModeChange}
              />
              <span className="search-form__mode-text">{option.label}</span>
            </label>
          ))}
        </fieldset>
        <div className="search-form__field">
          <label className="visually-hidden" htmlFor="search-query">
            Compuesto que quieres buscar
          </label>
          <input
            className="search-form__input"
            id="search-query"
            type="search"
            name="query"
            value={query}
            onChange={handleQueryChange}
            placeholder={currentOption.placeholder}
            required
            pattern=".*\S.*"
            title="Escribe al menos una letra o un número"
            maxLength={100}
            autoComplete="off"
          />
          <button
            className="button search-form__button"
            type="submit"
            disabled={isLoading}
          >
            {isLoading ? 'Buscando…' : 'Buscar'}
          </button>
        </div>
      </form>
      <div className="search__suggestions">
        <p className="search__suggestions-title">Prueba con:</p>
        <ul className="search__suggestions-list">
          {SEARCH_SUGGESTIONS.map((suggestion) => (
            <li key={suggestion.mode + '-' + suggestion.query}>
              <button
                className="button button_variant_chip"
                type="button"
                onClick={() => handleSuggestionClick(suggestion)}
                disabled={isLoading}
              >
                {suggestion.label}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default SearchForm;
