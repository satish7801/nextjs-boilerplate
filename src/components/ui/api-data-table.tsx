
"use client";

import * as React from "react";
import { useCallback, useEffect, useState, useRef } from "react";
import { useApi } from "@/hooks/use-api";
import { useToast } from "@/hooks/use-toast";
import { DataTable, type ColumnDef, type SortDescriptor } from "./data-table";

export type { ColumnDef, SortDescriptor };

export interface ApiDataTableProps<TData> {
  columns: ColumnDef<TData>[];
  apiRoute: string;
  dataKey?: string; // Key in response that contains the data array (default: 'data' or auto-detect)
  totalPagesKey?: string; // Key in response that contains totalPages (default: 'totalPages')
  emptyState?: React.ReactNode;
  defaultPageSize?: number;
  defaultSort?: SortDescriptor;
  queryParams?: Record<string, string | number | boolean | null | undefined>; // Additional query params
  onDataChange?: (data: TData[]) => void; // Callback when data changes
  transformResponse?: (response: any) => { data: TData[]; totalPages: number }; // Custom response transformer
  clientSidePagination?: boolean; // If true, fetch all data and paginate on client side
}

export function ApiDataTable<TData>({
  columns,
  apiRoute,
  dataKey,
  totalPagesKey = 'totalPages',
  emptyState = <p>No results found.</p>,
  defaultPageSize = 10,
  defaultSort = { column: '', direction: 'desc' },
  queryParams = {},
  onDataChange,
  transformResponse,
  clientSidePagination = false,
}: ApiDataTableProps<TData>) {
  const api = useApi();
  const { toast } = useToast();
  const [allData, setAllData] = useState<TData[]>([]); // Store all data for client-side pagination
  const [data, setData] = useState<TData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [totalPages, setTotalPages] = useState(1);
  const [sortDescriptor, setSortDescriptor] = useState<SortDescriptor>(defaultSort);
  
  // Refs to prevent concurrent calls and track in-flight requests
  const isFetchingRef = useRef(false);
  const requestIdRef = useRef(0);
  const apiRef = useRef(api);
  const toastRef = useRef(toast);
  const apiRouteRef = useRef(apiRoute);
  const onDataChangeRef = useRef(onDataChange);
  const queryParamsRef = useRef(queryParams);
  const transformResponseRef = useRef(transformResponse);
  const dataKeyRef = useRef(dataKey);
  const totalPagesKeyRef = useRef(totalPagesKey);
  
  // Update api and toast refs
  useEffect(() => {
    apiRef.current = api;
    toastRef.current = toast;
  }, [api, toast]);

  // Store current values in refs to avoid recreating fetchData
  const currentPageRef = useRef(currentPage);
  const pageSizeRef = useRef(pageSize);
  const sortDescriptorRef = useRef(sortDescriptor);
  const clientSidePaginationRef = useRef(clientSidePagination);
  
  // Update refs when values change
  useEffect(() => {
    currentPageRef.current = currentPage;
    pageSizeRef.current = pageSize;
    sortDescriptorRef.current = sortDescriptor;
    clientSidePaginationRef.current = clientSidePagination;
  }, [currentPage, pageSize, sortDescriptor, clientSidePagination]);

  // Update refs when props change
  useEffect(() => {
    apiRouteRef.current = apiRoute;
    onDataChangeRef.current = onDataChange;
    queryParamsRef.current = queryParams;
    transformResponseRef.current = transformResponse;
    dataKeyRef.current = dataKey;
    totalPagesKeyRef.current = totalPagesKey;
  }, [apiRoute, onDataChange, queryParams, transformResponse, dataKey, totalPagesKey]);

  // Single fetch function that uses refs - stable reference
  const fetchData = useCallback(async () => {
    // Prevent concurrent calls - use a lock
    if (isFetchingRef.current) {
      return;
    }
    
    // Generate unique request ID for this fetch
    const currentRequestId = ++requestIdRef.current;
    
    // Set lock immediately
    isFetchingRef.current = true;
    setIsLoading(true);
    
    try {
      const params = new URLSearchParams();

      // Only add pagination params if not using client-side pagination
      if (!clientSidePaginationRef.current) {
        params.append('page', currentPageRef.current.toString());
        params.append('pageSize', pageSizeRef.current.toString());
      }

      // Add sorting params if sort descriptor is set (only if API supports it)
      if (sortDescriptorRef.current.column && !clientSidePaginationRef.current) {
        params.append('sortBy', String(sortDescriptorRef.current.column));
        params.append('sortOrder', sortDescriptorRef.current.direction);
      }

      // Add additional query params
      Object.entries(queryParamsRef.current).forEach(([key, value]) => {
        if (value !== null && value !== undefined && value !== '') {
          params.append(key, String(value));
        }
      });

      const url = params.toString() ? `${apiRouteRef.current}?${params.toString()}` : apiRouteRef.current;
      const response = await apiRef.current.get(url);

      // Ignore response if a newer request has been initiated
      if (currentRequestId !== requestIdRef.current) {
        return;
      }

      if (response) {
        let fetchedData: TData[] = [];
        let fetchedTotalPages = 1;

        if (transformResponseRef.current) {
          const transformed = transformResponseRef.current(response);
          fetchedData = transformed.data;
          fetchedTotalPages = transformed.totalPages;
        } else {
          // Auto-detect data key
          if (dataKeyRef.current) {
            fetchedData = response[dataKeyRef.current] || [];
          } else {
            // Try common keys
            if (Array.isArray(response)) {
              fetchedData = response;
            } else if (response.data && Array.isArray(response.data)) {
              fetchedData = response.data;
            } else if (response.users && Array.isArray(response.users)) {
              fetchedData = response.users;
            } else if (response.accounts && Array.isArray(response.accounts)) {
              fetchedData = response.accounts;
            } else if (response.leads && Array.isArray(response.leads)) {
              fetchedData = response.leads;
            } else if (response.tickets && Array.isArray(response.tickets)) {
              fetchedData = response.tickets;
            } else {
              // Try to find first array value
              const arrayValue = Object.values(response).find(v => Array.isArray(v));
              fetchedData = arrayValue as TData[] || [];
            }
          }

          // Get totalPages
          if (totalPagesKeyRef.current && response[totalPagesKeyRef.current] !== undefined) {
            fetchedTotalPages = response[totalPagesKeyRef.current];
          } else if (response.totalPages !== undefined) {
            fetchedTotalPages = response.totalPages;
          } else if (Array.isArray(response)) {
            // If response is array, calculate pages
            fetchedTotalPages = Math.max(1, Math.ceil(response.length / pageSizeRef.current));
          }
        }

        if (clientSidePaginationRef.current) {
          // Store all data and paginate on client
          setAllData(fetchedData);
          const startIndex = (currentPageRef.current - 1) * pageSizeRef.current;
          const endIndex = startIndex + pageSizeRef.current;
          const paginatedData = fetchedData.slice(startIndex, endIndex);
          setData(paginatedData);
          setTotalPages(Math.max(1, Math.ceil(fetchedData.length / pageSizeRef.current)));
          
          if (onDataChangeRef.current) {
            onDataChangeRef.current(paginatedData);
          }
        } else {
          setData(fetchedData);
          setTotalPages(fetchedTotalPages);
          
          if (onDataChangeRef.current) {
            onDataChangeRef.current(fetchedData);
          }
        }
      }
    } catch (error: any) {
      // Don't show error if request was aborted
      if (error.name === 'AbortError') {
        return;
      }
      toastRef.current({
        variant: 'destructive',
        title: 'Error',
        description: error.message || 'Failed to fetch data',
      });
      setData([]);
      setAllData([]);
      setTotalPages(1);
    } finally {
      isFetchingRef.current = false;
      setIsLoading(false);
    }
  }, []); // No dependencies - all values come from refs

  // Store fetch function in ref to make it stable
  const fetchDataRef = useRef(fetchData);
  fetchDataRef.current = fetchData;

  // Track last fetch parameters to prevent duplicate calls
  const lastFetchParamsRef = useRef<string>('');

  // Serialize queryParams to detect actual changes
  const queryParamsString = React.useMemo(() => JSON.stringify(queryParams), [queryParams]);
  const sortDescriptorString = React.useMemo(() => JSON.stringify(sortDescriptor), [sortDescriptor]);

  // Create a stable key for the current fetch parameters
  const fetchKey = React.useMemo(() => {
    return JSON.stringify({
      currentPage,
      pageSize,
      sortDescriptor: sortDescriptorString,
      apiRoute,
      queryParams: queryParamsString,
    });
  }, [currentPage, pageSize, sortDescriptorString, apiRoute, queryParamsString]);

  // Single effect to trigger fetch when dependencies change
  useEffect(() => {
    // Skip if already fetching
    if (isFetchingRef.current) {
      return;
    }

    // Skip if parameters haven't changed (prevent duplicate calls)
    if (lastFetchParamsRef.current === fetchKey) {
      return;
    }

    // Mark that we're about to fetch with these parameters
    lastFetchParamsRef.current = fetchKey;
    
    // Use the ref to call the latest fetchData function
    fetchDataRef.current();
  }, [fetchKey]);

  // Handle client-side pagination when page or pageSize changes
  useEffect(() => {
    if (clientSidePagination && allData.length > 0) {
      const startIndex = (currentPage - 1) * pageSize;
      const endIndex = startIndex + pageSize;
      const paginatedData = allData.slice(startIndex, endIndex);
      setData(paginatedData);
      setTotalPages(Math.max(1, Math.ceil(allData.length / pageSize)));
      
      if (onDataChangeRef.current) {
        onDataChangeRef.current(paginatedData);
      }
    }
  }, [currentPage, pageSize, clientSidePagination, allData]);

  const handlePageChange = useCallback((page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  }, [totalPages]);

  const handlePageSizeChange = useCallback((size: number) => {
    setPageSize(size);
    setCurrentPage(1); // Reset to first page when page size changes
  }, []);

  const handleSortChange = useCallback((newSortDescriptor: SortDescriptor) => {
    setSortDescriptor(newSortDescriptor);
    setCurrentPage(1); // Reset to first page on sort change
  }, []);

  return (
    <DataTable
      columns={columns}
      data={data}
      isLoading={isLoading}
      sortDescriptor={sortDescriptor}
      onSortChange={handleSortChange}
      pagination={{
        currentPage,
        totalPages,
        pageSize,
        onPageChange: handlePageChange,
        onPageSizeChange: handlePageSizeChange,
      }}
      emptyState={emptyState}
    />
  );
}
