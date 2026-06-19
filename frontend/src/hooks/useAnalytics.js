import { useState, useCallback } from 'react';
import { analyticsAPI } from '../services/api';
import toast from 'react-hot-toast';

export const useAnalytics = () => {
  const [dashboard, setDashboard] = useState(null);
  const [monthly, setMonthly] = useState([]);
  const [yearly, setYearly] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await analyticsAPI.getDashboard();
      setDashboard(data.data);
    } catch (err) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchMonthly = useCallback(async (year) => {
    try {
      const { data } = await analyticsAPI.getMonthly(year);
      setMonthly(data.data.monthly);
    } catch (err) {
      toast.error('Failed to load monthly data');
    }
  }, []);

  const fetchYearly = useCallback(async () => {
    try {
      const { data } = await analyticsAPI.getYearly();
      setYearly(data.data.yearly);
    } catch (err) {
      toast.error('Failed to load yearly data');
    }
  }, []);

  const fetchCategories = useCallback(async (params) => {
    try {
      const { data } = await analyticsAPI.getCategories(params);
      setCategories(data.data.categories);
    } catch (err) {
      toast.error('Failed to load category data');
    }
  }, []);

  return {
    dashboard, monthly, yearly, categories, loading,
    fetchDashboard, fetchMonthly, fetchYearly, fetchCategories,
  };
};
