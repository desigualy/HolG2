import React, {
  useState,
  useEffect,
  useContext,
  useMemo,
  useCallback,
  type ComponentType
} from 'react';
import { VoiceContext } from '../../context/VoiceContext';
import { useEmotionalResonanceContext } from '../../context/EmotionalResonanceContext';
import { useSpeechOutput } from '../../hooks/voice/useSpeechOutput';
import { useCognitiveLoad } from '../../hooks/cognitive/useCognitiveLoad';
import { useDyslexiaFont } from '../../hooks/accessibility/useDyslexiaFont';
import GentleTitle from '../ui/GentleTitle';
import { EmotionalCard } from '../ui/EmotionalCard';
import ResonanceIndicator from '../ui/ResonanceIndicator';
import { BladeBookEntry } from './BladeBookEntry';
import { applyDyslexiaStyles } from '../../lib/accessibility/applyDyslexiaStyles';
import { neurodiverseDate } from '../../utils/neurodiverseTime';
import { getEntriesFromStorage } from '../../utils/bladebookUtils';
import { generateEmotionalTags } from '../../lib/emotional/tagGenerator';
import './BladeBookList.css';

const VIEW_MODES = {
  LIST: 'list',
  GRID: 'grid',
  COMPACT: 'compact'
};

const SORT_OPTIONS = {
  NEWEST: 'newest',
  OLDEST: 'oldest',
  EMOTIONAL: 'emotional',
  TITLE: 'title'
};

const EMOTIONAL_FILTERS = [
  { id: 'all', label: 'All States' },
  { id: 'calm', label: 'Calm' },
  { id: 'reflective', label: 'Reflective' },
  { id: 'energetic', label: 'Energetic' },
  { id: 'contemplative', label: 'Contemplative' },
  { id: 'overwhelmed', label: 'Overwhelmed' }
];

const TAG_COLORS = [
  '#E3D9CA',
  '#D4C8B0',
  '#C5B7A0',
  '#B6A690',
  '#A79580',
  '#988470'
];

// Loosen ResonanceIndicator props locally so we can pass "state"/"size"
const AnyResonanceIndicator = ResonanceIndicator as ComponentType<any>;

export const BladeBookList: React.FC<{
  onEntrySelect?: (entryId: string) => void;
  onNewEntry?: () => void;
  initialViewMode?: string;
}> = ({ onEntrySelect, onNewEntry, initialViewMode = VIEW_MODES.LIST }) => {
  // Voice context optional – guard access
  const voiceCtx = useContext(VoiceContext);
  const isVoiceActive = voiceCtx?.isVoiceActive ?? false;
  const voiceModeClass = isVoiceActive ? 'voice-on' : 'voice-off';

  // Emotional resonance – normalise into a vector shape
  const emotionalCtx = useEmotionalResonanceContext() as any;
  const resonanceVector =
    emotionalCtx.resonanceVector ??
    emotionalCtx.vector ??
    emotionalCtx.currentVector ??
    emotionalCtx.currentState?.vector ??
    [];

  // Cognitive load + dyslexia
  const { cognitiveLoad } = useCognitiveLoad();
  const { isDyslexic } = useDyslexiaFont();

  const { speakCalmly } = useSpeechOutput();

  const [entries, setEntries] = useState<any[]>([]);
  const [viewMode, setViewMode] = useState(initialViewMode);
  const [sortOption, setSortOption] = useState(SORT_OPTIONS.NEWEST);
  const [emotionalFilter, setEmotionalFilter] = useState('all');
  const [tagFilter, setTagFilter] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [availableTags, setAvailableTags] = useState<string[]>([]);

  // Apply dyslexia-friendly styles when cognitive load is high or dyslexia mode is on
  useEffect(() => {
    const highLoad = cognitiveLoad * 100 > 60;
    return applyDyslexiaStyles(isDyslexic || highLoad);
  }, [isDyslexic, cognitiveLoad]);

  // Load entries from storage
  useEffect(() => {
    const loadEntries = async () => {
      try {
        setIsLoading(true);
        const storedEntries = getEntriesFromStorage();

        // Generate tags if missing
        const processedEntries = storedEntries.map((entry) => {
          if (!entry.tags || entry.tags.length === 0) {
            return {
              ...entry,
              tags: generateEmotionalTags(entry.content, resonanceVector)
            };
          }
          return entry;
        });

        setEntries(processedEntries);

        // Extract unique tags
        const allTags = processedEntries.flatMap((entry) => entry.tags);
        const uniqueTags = Array.from(new Set(allTags)).sort();
        setAvailableTags(uniqueTags);
      } catch (error) {
        console.error('Journal load failed', error);
        if (isVoiceActive) {
          speakCalmly(
            "Your journal entries couldn't be loaded. Please try again gently."
          );
        }
      } finally {
        setIsLoading(false);
      }
    };

    loadEntries();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---------------- Core callbacks ----------------

  const handleNewEntry = useCallback(() => {
    if (onNewEntry) onNewEntry();
    if (isVoiceActive) {
      speakCalmly('Opening a new journal page for your thoughts.');
    }
  }, [onNewEntry, isVoiceActive, speakCalmly]);

  const handleTagClick = useCallback(
    (tag: string) => {
      if (tagFilter === tag) {
        setTagFilter(null);
        if (isVoiceActive) {
          speakCalmly('Tag filter cleared.');
        }
      } else {
        setTagFilter(tag);
        if (isVoiceActive) {
          speakCalmly(`Filtering by ${tag}`);
        }
      }
    },
    [tagFilter, isVoiceActive, speakCalmly]
  );

  const handleClearFilters = useCallback(() => {
    setEmotionalFilter('all');
    setTagFilter(null);
    setSearchQuery('');
    if (isVoiceActive) {
      speakCalmly('All filters cleared.');
    }
  }, [isVoiceActive, speakCalmly]);

  // ---------------- Voice commands ----------------

  useEffect(() => {
    if (!isVoiceActive) return;

    const handleVoiceCommand = (command: string) => {
      const lower = command.toLowerCase();

      if (lower.includes('new entry') || lower.includes('start writing')) {
        handleNewEntry();
      }
      if (lower.includes('list view')) {
        setViewMode(VIEW_MODES.LIST);
      }
      if (lower.includes('grid view')) {
        setViewMode(VIEW_MODES.GRID);
      }
      if (lower.includes('compact view')) {
        setViewMode(VIEW_MODES.COMPACT);
      }
      if (lower.includes('filter by')) {
        const matchedFilter = EMOTIONAL_FILTERS.find((filter) =>
          lower.includes(filter.id)
        );
        if (matchedFilter) setEmotionalFilter(matchedFilter.id);
      }
      if (lower.includes('clear filter')) {
        setEmotionalFilter('all');
        setTagFilter(null);
      }
      if (lower.includes('search for')) {
        const query = lower.replace('search for', '').trim();
        if (query) setSearchQuery(query);
      }
      if (lower.includes('sort by')) {
        if (lower.includes('newest')) setSortOption(SORT_OPTIONS.NEWEST);
        if (lower.includes('oldest')) setSortOption(SORT_OPTIONS.OLDEST);
        if (lower.includes('emotional')) setSortOption(SORT_OPTIONS.EMOTIONAL);
        if (lower.includes('title')) setSortOption(SORT_OPTIONS.TITLE);
      }
    };

    registerVoiceCommands(handleVoiceCommand);
    return () => unregisterVoiceCommands();
  }, [isVoiceActive, handleNewEntry, tagFilter, emotionalFilter, viewMode]);

  // Filter and sort entries
  const filteredEntries = useMemo(() => {
    return entries
      .filter((entry) => {
        // Emotional state filter
        if (
          emotionalFilter !== 'all' &&
          entry.emotionalState !== emotionalFilter
        ) {
          return false;
        }

        // Tag filter
        if (tagFilter && !entry.tags.includes(tagFilter)) {
          return false;
        }

        // Search query
        if (searchQuery) {
          const searchLower = searchQuery.toLowerCase();
          const contentMatch = entry.content
            .toLowerCase()
            .includes(searchLower);
          const titleMatch = entry.title.toLowerCase().includes(searchLower);
          const tagMatch = entry.tags.some((tag: string) =>
            tag.toLowerCase().includes(searchLower)
          );

          if (!titleMatch && !contentMatch && !tagMatch) {
            return false;
          }
        }

        return true;
      })
      .sort((a, b) => {
        switch (sortOption) {
          case SORT_OPTIONS.NEWEST:
            return (
              new Date(b.createdAt).getTime() -
              new Date(a.createdAt).getTime()
            );
          case SORT_OPTIONS.OLDEST:
            return (
              new Date(a.createdAt).getTime() -
              new Date(b.createdAt).getTime()
            );
          case SORT_OPTIONS.EMOTIONAL:
            return (b.resonanceScore || 0) - (a.resonanceScore || 0);
          case SORT_OPTIONS.TITLE:
            return a.title.localeCompare(b.title);
          default:
            return 0;
        }
      });
  }, [entries, emotionalFilter, tagFilter, searchQuery, sortOption]);

  const renderTag = (tag: string, index: number) => {
    const isActive = tagFilter === tag;
    const colorIndex = index % TAG_COLORS.length;

    return (
      <button
        key={tag}
        className={`tag ${isActive ? 'active' : ''}`}
        onClick={() => handleTagClick(tag)}
        aria-label={`Filter by ${tag} tag`}
        aria-pressed={isActive}
        style={{
          backgroundColor: isActive ? TAG_COLORS[colorIndex] : 'transparent',
          borderColor: TAG_COLORS[colorIndex]
        }}
      >
        {tag}
      </button>
    );
  };

  if (isLoading) {
    return (
      <div className="bladebook-list loading">
        <AnyResonanceIndicator state="calibrating" />
        <p>Gently gathering your thoughts...</p>
      </div>
    );
  }

  return (
    <div className={`bladebook-list ${viewMode} ${voiceModeClass}`}>
      <div className="list-header">
        <div className="header-top">
          <GentleTitle>Your Journal Entries</GentleTitle>

          <div className="controls">
            <button
              onClick={handleNewEntry}
              className="new-entry-button"
              aria-label="Create new journal entry"
            >
              + New Entry
            </button>
          </div>
        </div>

        <div className="filters-container">
          <div className="search-filter">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search entries..."
              aria-label="Search journal entries"
              className="search-input"
            />
          </div>

          <div className="emotional-filter">
            <label>Emotional State:</label>
            <select
              value={emotionalFilter}
              onChange={(e) => setEmotionalFilter(e.target.value)}
              aria-label="Filter by emotional state"
            >
              {EMOTIONAL_FILTERS.map((filter) => (
                <option key={filter.id} value={filter.id}>
                  {filter.label}
                </option>
              ))}
            </select>
          </div>

          <div className="sort-filter">
            <label>Sort By:</label>
            <select
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value)}
              aria-label="Sort entries"
            >
              <option value={SORT_OPTIONS.NEWEST}>Newest First</option>
              <option value={SORT_OPTIONS.OLDEST}>Oldest First</option>
              <option value={SORT_OPTIONS.EMOTIONAL}>Emotional Intensity</option>
              <option value={SORT_OPTIONS.TITLE}>Title (A-Z)</option>
            </select>
          </div>

          <div className="view-toggle">
            <button
              className={`view-button ${
                viewMode === VIEW_MODES.LIST ? 'active' : ''
              }`}
              onClick={() => setViewMode(VIEW_MODES.LIST)}
              aria-label="List view"
              aria-pressed={viewMode === VIEW_MODES.LIST}
            >
              ≡
            </button>
            <button
              className={`view-button ${
                viewMode === VIEW_MODES.GRID ? 'active' : ''
              }`}
              onClick={() => setViewMode(VIEW_MODES.GRID)}
              aria-label="Grid view"
              aria-pressed={viewMode === VIEW_MODES.GRID}
            >
              ☷
            </button>
            <button
              className={`view-button ${
                viewMode === VIEW_MODES.COMPACT ? 'active' : ''
              }`}
              onClick={() => setViewMode(VIEW_MODES.COMPACT)}
              aria-label="Compact view"
              aria-pressed={viewMode === VIEW_MODES.COMPACT}
            >
              ⋮
            </button>
          </div>
        </div>

        {(emotionalFilter !== 'all' || tagFilter || searchQuery) && (
          <div className="active-filters">
            <span>Active filters:</span>
            {emotionalFilter !== 'all' && (
              <span className="filter-tag">
                {EMOTIONAL_FILTERS.find((f) => f.id === emotionalFilter)?.label}
                <button
                  onClick={() => setEmotionalFilter('all')}
                  aria-label="Remove emotional filter"
                >
                  &times;
                </button>
              </span>
            )}
            {tagFilter && (
              <span className="filter-tag">
                {tagFilter}
                <button
                  onClick={() => setTagFilter(null)}
                  aria-label="Remove tag filter"
                >
                  &times;
                </button>
              </span>
            )}
            {searchQuery && (
              <span className="filter-tag">
                Search: "{searchQuery}"
                <button
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                >
                  &times;
                </button>
              </span>
            )}
            <button
              onClick={handleClearFilters}
              className="clear-filters"
              aria-label="Clear all filters"
            >
              Clear All
            </button>
          </div>
        )}
      </div>

      <div className="tags-container">
        <div className="tags-scroller">
          {availableTags.map((tag, index) => renderTag(tag, index))}
        </div>
      </div>

      {filteredEntries.length === 0 ? (
        <ElotionalCardEmpty
          handleClearFilters={handleClearFilters}
          handleNewEntry={handleNewEntry}
        />
      ) : viewMode === VIEW_MODES.GRID ? (
        <div className="grid-view">
          {filteredEntries.map((entry) => (
            <div
              key={entry.id}
              className="grid-item"
              onClick={() => onEntrySelect && onEntrySelect(entry.id)}
            >
              <BladeBookEntry
                entry={entry}
                viewMode="compact"
                onUpdate={(updatedEntry) => {
                  setEntries((prev) =>
                    prev.map((e) =>
                      e.id === updatedEntry.id ? updatedEntry : e
                    )
                  );
                }}
                onDelete={(deletedId) => {
                  setEntries((prev) => prev.filter((e) => e.id !== deletedId));
                }}
              />
            </div>
          ))}
        </div>
      ) : (
        <div className="list-container">
          {filteredEntries.map((entry) => (
            <div
              key={entry.id}
              className="list-item"
              onClick={() => onEntrySelect && onEntrySelect(entry.id)}
            >
              <BladeBookEntry
                entry={entry}
                viewMode={viewMode === VIEW_MODES.COMPACT ? 'compact' : 'expanded'}
                onUpdate={(updatedEntry) => {
                  setEntries((prev) =>
                    prev.map((e) =>
                      e.id === updatedEntry.id ? updatedEntry : e
                    )
                  );
                }}
                onDelete={(deletedId) => {
                  setEntries((prev) => prev.filter((e) => e.id !== deletedId));
                }}
              />
            </div>
          ))}
        </div>
      )}

      <div className="list-footer">
        <span className="entry-count">
          Showing {filteredEntries.length} of {entries.length} entries
        </span>
        <span className="last-sync">
          Last updated:{' '}
          {neurodiverseDate(new Date().toISOString(), 'time')}
        </span>
      </div>
    </div>
  );
};

// Small helper to keep the empty-state block readable above
const ElotionalCardEmpty: React.FC<{
  handleClearFilters: () => void;
  handleNewEntry: () => void;
}> = ({ handleClearFilters, handleNewEntry }) => (
  <EmotionalCard className="empty-state">
    <p>No journal entries match your filters.</p>
    <button
      onClick={handleClearFilters}
      className="clear-filters"
      aria-label="Clear all filters"
    >
      Clear Filters
    </button>
    <button
      onClick={handleNewEntry}
      className="new-entry-button"
      aria-label="Create new journal entry"
    >
      + New Entry
    </button>
  </EmotionalCard>
);

// Voice command registration stubs
const registerVoiceCommands = (handler: (cmd: string) => void) => {
  /* Voice SDK integration */
};
const unregisterVoiceCommands = () => {};

export default function AutoStubComponent() {
  return null;
}
