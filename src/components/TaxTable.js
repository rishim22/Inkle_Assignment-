import React, { useState, useEffect, useMemo } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  flexRender,
} from '@tanstack/react-table';
import { taxesAPI } from '../services/api';
import EditModal from './EditModal';

const TaxTable = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sorting, setSorting] = useState([]);
  const [globalFilter, setGlobalFilter] = useState('');
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);

  useEffect(() => {
    fetchTaxes();
  }, []);

  const fetchTaxes = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await taxesAPI.getTaxes();
      setData(response.data);
    } catch (err) {
      setError('Failed to load data');
      console.error('Error fetching taxes:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (row) => {
    setSelectedRow(row.original);
    setEditModalOpen(true);
  };

  const handleSave = async (updatedData) => {
    try {
      await taxesAPI.updateTax(updatedData.id, updatedData);
      
      // Update local state
      setData(prevData =>
        prevData.map(item =>
          item.id === updatedData.id ? updatedData : item
        )
      );
    } catch (err) {
      console.error('Error updating tax:', err);
      throw err;
    }
  };

  const columns = useMemo(
    () => [
      {
        accessorKey: 'id',
        header: 'ID',
        size: 80,
      },
      {
        accessorKey: 'name',
        header: 'Name',
        size: 200,
      },
      {
        accessorKey: 'country',
        header: 'Country',
        size: 150,
      },
      {
        accessorKey: 'gender',
        header: 'Gender',
        size: 100,
        cell: ({ getValue }) => {
          const gender = getValue();
          return gender ? gender.charAt(0).toUpperCase() + gender.slice(1) : '-';
        },
      },
      {
        accessorKey: 'tax',
        header: 'Tax',
        size: 100,
        cell: ({ getValue }) => {
          const value = getValue();
          return value ? `${value}%` : '-';
        },
      },
      {
        accessorKey: 'entity',
        header: 'Entity',
        size: 150,
      },
      {
        accessorKey: 'requestDate',
        header: 'Request Date',
        size: 150,
        cell: ({ getValue }) => {
          const date = getValue();
          return date ? new Date(date).toLocaleDateString() : '-';
        },
      },
      {
        id: 'actions',
        header: 'Actions',
        size: 80,
        cell: ({ row }) => (
          <button
            className="edit-btn"
            onClick={() => handleEdit(row)}
            title="Edit"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
              <path d="m18.5 2.5 3 3L12 15l-4 1 1-4 9.5-9.5z" />
            </svg>
          </button>
        ),
      },
    ],
    []
  );

  const table = useReactTable({
    data,
    columns,
    state: {
      sorting,
      globalFilter,
    },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  });

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  if (error) {
    return (
      <div className="error">
        <p>{error}</p>
        <button onClick={fetchTaxes} className="btn btn-primary">
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="table-header">
        <h1 className="table-title">
          Tax Records Management
        </h1>
        <div className="search-container">
          <input
            type="text"
            placeholder="Search records..."
            value={globalFilter ?? ''}
            onChange={(e) => setGlobalFilter(e.target.value)}
            className="form-input search-input"
          />
        </div>
      </div>

      <div className="table-container">
        <table className="table">
          <thead>
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    style={{
                      width: header.getSize(),
                      cursor: header.column.getCanSort() ? 'pointer' : 'default',
                    }}
                    onClick={header.column.getToggleSortingHandler()}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      {flexRender(
                        header.column.columnDef.header,
                        header.getContext()
                      )}
                      {header.column.getCanSort() && (
                        <span className="sort-indicator">
                          {{
                            asc: '↑',
                            desc: '↓',
                          }[header.column.getIsSorted()] ?? '↕'}
                        </span>
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row) => (
              <tr key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <EditModal
        isOpen={editModalOpen}
        onClose={() => {
          setEditModalOpen(false);
          setSelectedRow(null);
        }}
        rowData={selectedRow}
        onSave={handleSave}
      />
    </div>
  );
};

export default TaxTable;