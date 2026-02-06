import { useState, useCallback, useMemo } from 'react';
import { fetchRules, toggleRule, bulkToggleRules } from '../services/api';

export const useRules = (loggedIn) => {
  const [rules, setRules] = useState([]);
  const [rulesLoading, setRulesLoading] = useState(false);
  const [togglingId, setTogglingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterActive, setFilterActive] = useState('all');
  const [bulkToggling, setBulkToggling] = useState(false); // ✅ Yahan move kiya

  const fetchValidationRules = useCallback(async () => {
    if (!loggedIn) return;
    
    setRulesLoading(true);
    try {
      const data = await fetchRules();
      setRules(data.records || []);
      return { 
        success: true, 
        message: data.records && data.records.length > 0 
          ? `Successfully loaded ${data.records.length} validation rule${data.records.length === 1 ? '' : 's'}`
          : 'No validation rules found in this Salesforce org'
      };
    } catch (error) {
      console.error('Failed to fetch rules:', error);
      setRules([]);
      return { success: false, message: 'Failed to fetch validation rules. Please check your connection.' };
    } finally {
      setRulesLoading(false);
    }
  }, [loggedIn]);

  const handleToggle = useCallback(async (rule, showToast) => {
    const ruleId = rule.Id;
    const newActive = !rule.Active;

    setTogglingId(ruleId);
    try {
      await toggleRule(ruleId, newActive);
      
      setRules((prev) =>
        prev.map((r) => (r.Id === ruleId ? { ...r, Active: newActive } : r))
      );

      if (showToast) {
        showToast(
          `Validation rule "${rule.ValidationName}" has been ${newActive ? 'enabled' : 'disabled'}`,
          'success'
        );
      }
      return { success: true };
    } catch (error) {
      console.error('Failed to toggle rule:', error);
      if (showToast) {
        showToast('Failed to update validation rule. Please try again.', 'error');
      }
      return { success: false };
    } finally {
      setTogglingId(null);
    }
  }, []);

  // ✅ Yahan move kiya - hook ke andar
  const handleBulkToggle = useCallback(async (active, showToast) => {
    if (!rules.length) return;
    setBulkToggling(true);
    try {
      const ruleIds = rules.map((r) => r.Id);
      const result = await bulkToggleRules(ruleIds, active);
      if (result.success) {
        setRules((prev) => prev.map((r) => ({ ...r, Active: active })));
        if (showToast) {
          showToast(
            `All validation rules have been ${active ? 'enabled' : 'disabled'}.`,
            'success'
          );
        }
        return { success: true };
      } else {
        if (showToast) {
          showToast('Bulk update failed. Please try again.', 'error');
        }
        return { success: false };
      }
    } catch (error) {
      if (showToast) {
        showToast('Bulk update failed. Please try again.', 'error');
      }
      return { success: false };
    } finally {
      setBulkToggling(false);
    }
  }, [rules]);

  const filteredRules = useMemo(() => {
    return rules.filter((rule) => {
      const matchesSearch = rule.ValidationName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           rule.EntityName.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesFilter = filterActive === 'all' ||
                           (filterActive === 'active' && rule.Active) ||
                           (filterActive === 'inactive' && !rule.Active);

      return matchesSearch && matchesFilter;
    });
  }, [rules, searchTerm, filterActive]);

  return {
    rules,
    rulesLoading,
    togglingId,
    searchTerm,
    filterActive,
    setSearchTerm,
    setFilterActive,
    fetchValidationRules,
    handleToggle,
    handleBulkToggle,
    bulkToggling,
    filteredRules,
  };
};