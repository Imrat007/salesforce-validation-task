import SearchBox from '../common/Searchbox';
import FilterGroup from '../common/Filtergroup';
import Button from '../common/Button';

const RulesHeader = ({
  totalCount,
  searchTerm,
  filterActive,
  onSearchChange,
  onFilterChange,
  onBulkEnable,
  onBulkDisable,
  bulkToggling,
}) => {
  return (
    <div className="rules-header">
      <div>
        <h2 className="rules-title">
          Validation Rules
          <span className="rules-count">({totalCount})</span>
        </h2>
        <p className="rules-subtitle">
          Manage validation rules across your Salesforce org
        </p>
      </div>

      <div className="rules-controls">
        <SearchBox value={searchTerm} onChange={onSearchChange} />
        <FilterGroup activeFilter={filterActive} onChange={onFilterChange} />
        <Button
          variant="success"
          onClick={onBulkEnable}
          disabled={bulkToggling}
        >
          {bulkToggling ? 'Enabling...' : 'Enable All'}
        </Button>
        <Button
          variant="danger"
          onClick={onBulkDisable}
          disabled={bulkToggling}
        >
          {bulkToggling ? 'Disabling...' : 'Disable All'}
        </Button>
      </div>
    </div>
  );
};

export default RulesHeader;