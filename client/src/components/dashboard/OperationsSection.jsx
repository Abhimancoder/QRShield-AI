import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  QrCode,
  Layers,
  SearchCode,
  ShieldAlert,
  Globe,
  Radio,
  Lock,
  GitBranch,
  FileSpreadsheet,
  FileText,
  Sparkles,
  Server,
  ArrowRight,
  Filter,
  Search,
  SlidersHorizontal,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { securityOperations } from '../../data/sampleOperations.js';
import './OperationsSection.css';

// Map icon strings to Lucide icon components
const iconMap = {
  QrCode,
  Layers,
  SearchCode,
  ShieldAlert,
  Globe,
  Radio,
  Lock,
  GitBranch,
  FileSpreadsheet,
  FileText,
  Sparkles,
  Server
};

export default function OperationsSection({
  operations = securityOperations,
  isLoading = false,
  onExecuteOperation
}) {
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [executedFeedback, setExecutedFeedback] = useState(null);

  // Extract unique categories dynamically
  const categories = useMemo(() => {
    const cats = ['All', ...new Set(operations.map(op => op.category))];
    return cats;
  }, [operations]);

  // Filter operations dynamically based on category & search term
  const filteredOperations = useMemo(() => {
    return operations.filter(op => {
      const matchesCategory = selectedCategory === 'All' || op.category === selectedCategory;
      const matchesSearch = op.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            op.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            op.category.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [operations, selectedCategory, searchQuery]);

  // Handle card click
  const handleCardClick = (op) => {
    setExecutedFeedback(`Selected Operation: "${op.title}"`);
    setTimeout(() => setExecutedFeedback(null), 3000);

    if (onExecuteOperation) {
      onExecuteOperation(op);
    } else if (op.actionPath) {
      navigate(op.actionPath);
    }
  };

  return (
    <section className="operations-section">
      {/* Header with Title, Count Badge and Filter Controls */}
      <div className="operations-header">
        <div className="operations-title-box">
          <div className="operations-title-row">
            <h2 className="operations-title">Security Operations Hub</h2>
            {/* Dynamic Counter Badge showing all available operations */}
            <span className="operations-count-badge">
              {filteredOperations.length} of {operations.length} Operations
            </span>
          </div>
          <p className="operations-subtitle">
            Dynamic security operation center supporting automated triaging, batch decoding,
            deep URL forensics, and threat simulation workflows.
          </p>
        </div>

        {/* Filter and Search Bar */}
        <div className="operations-controls">
          <div className="operations-search-wrapper">
            <Search size={15} className="op-search-icon" />
            <input
              type="text"
              placeholder="Filter operations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="op-search-input"
            />
          </div>

          <div className="category-chips">
            {categories.map(cat => (
              <button
                key={cat}
                className={`category-chip ${selectedCategory === cat ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Temporary Execution Notification */}
      {executedFeedback && (
        <div className="operation-toast">
          <CheckCircle2 size={16} color="#00f5d4" />
          <span>{executedFeedback}</span>
        </div>
      )}

      {/* Loading State */}
      {isLoading ? (
        <div className="operations-loading-state">
          <div className="loading-spinner" />
          <p>Loading security operations...</p>
        </div>
      ) : filteredOperations.length === 0 ? (
        /* Empty State */
        <div className="operations-empty-state">
          <AlertCircle size={36} color="#f4a261" />
          <h4>No Operations Found</h4>
          <p>No operations match your search "{searchQuery}" in category "{selectedCategory}".</p>
          <button
            className="btn-secondary"
            onClick={() => { setSelectedCategory('All'); setSearchQuery(''); }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        /* Dynamic Scalable CSS Grid: repeat(auto-fill, minmax(260px, 1fr)) */
        <div className="operations-grid" data-testid="operations-grid">
          {filteredOperations.map((op) => {
            const IconComponent = iconMap[op.iconName] || QrCode;
            return (
              <div
                key={op.id}
                className="operation-card"
                onClick={() => handleCardClick(op)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => { if (e.key === 'Enter') handleCardClick(op); }}
              >
                <div className="operation-card-top">
                  <div className="operation-icon-wrapper">
                    <IconComponent size={22} className="operation-icon" />
                  </div>
                  <span className={`badge ${op.badgeColor || 'badge-low'}`}>
                    {op.badge || op.category}
                  </span>
                </div>

                <div className="operation-card-body">
                  <h4 className="operation-card-title">{op.title}</h4>
                  <p className="operation-card-desc">{op.description}</p>
                </div>

                <div className="operation-card-footer">
                  <span className="operation-category-tag">{op.category}</span>
                  <div className="operation-action-link">
                    <span>Execute</span>
                    <ArrowRight size={14} className="action-arrow" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
