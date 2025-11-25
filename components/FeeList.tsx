import React from 'react';
import { Fee } from '../types';
import { TagIcon, ClipboardDocumentListIcon, ArrowDownTrayIcon } from '@heroicons/react/24/outline';
import { EXPORT_DISCLAIMER_TEXT, EXPORT_FOOTER_TEXT } from '../services/kajiadoBillData';

interface FeeListProps {
  fees: Fee[];
}

const FeeList: React.FC<FeeListProps> = ({ fees }) => {
  const total = fees.reduce((sum, fee) => sum + fee.amount, 0);

  const handleExport = () => {
    if (fees.length === 0) return;

    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Kajiado County Fee Estimate</title>
          <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #1e293b; line-height: 1.6; padding: 40px; max-width: 800px; margin: 0 auto; }
            .header { border-bottom: 3px solid #b91c1c; padding-bottom: 20px; margin-bottom: 30px; }
            h1 { color: #7f1d1d; margin: 0; font-size: 24px; }
            .subtitle { color: #64748b; font-size: 14px; margin-top: 5px; }
            .disclaimer { background-color: #fef2f2; padding: 15px; border-left: 4px solid #b91c1c; margin-bottom: 30px; font-size: 13px; color: #7f1d1d; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
            th { text-align: left; background-color: #f8fafc; padding: 12px; border-bottom: 2px solid #e2e8f0; font-size: 12px; text-transform: uppercase; color: #64748b; }
            td { padding: 12px; border-bottom: 1px solid #e2e8f0; vertical-align: top; }
            .code { font-family: monospace; color: #94a3b8; font-size: 11px; }
            .amount { font-weight: bold; color: #b91c1c; text-align: right; }
            .total-section { text-align: right; border-top: 2px solid #0f172a; padding-top: 20px; }
            .total-label { font-size: 14px; color: #64748b; text-transform: uppercase; font-weight: bold; }
            .total-amount { font-size: 28px; font-weight: bold; color: #7f1d1d; margin-top: 5px; }
            .footer { margin-top: 60px; text-align: center; font-size: 11px; color: #94a3b8; border-top: 1px solid #e2e8f0; padding-top: 20px; }
            @media print {
              body { padding: 0; }
              button { display: none; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Business Compliance Estimate</h1>
            <div class="subtitle">Kajiado County Finance Bill 2025 • Generated on ${new Date().toLocaleDateString()}</div>
          </div>

          <div class="disclaimer">
            ${EXPORT_DISCLAIMER_TEXT}
          </div>

          <table>
            <thead>
              <tr>
                <th width="15%">Code</th>
                <th width="50%">Description</th>
                <th width="15%">Freq</th>
                <th width="20%" style="text-align:right">Amount (KSh)</th>
              </tr>
            </thead>
            <tbody>
              ${fees.map(fee => `
                <tr>
                  <td class="code">${fee.code || '-'}</td>
                  <td>
                    <div style="font-weight:600; color:#334155">${fee.name}</div>
                    <div style="font-size:12px; color:#64748b">${fee.description}</div>
                  </td>
                  <td style="font-size:13px">${fee.frequency || 'One-off'}</td>
                  <td class="amount">${fee.amount.toLocaleString()}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>

          <div class="total-section">
            <div class="total-label">Total Estimated Payable</div>
            <div class="total-amount">KSh ${total.toLocaleString()}</div>
          </div>

          <div class="footer">
            ${EXPORT_FOOTER_TEXT}
          </div>
        </body>
      </html>
    `;

    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `kajiado-compliance-estimate-${new Date().toISOString().split('T')[0]}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="h-full flex flex-col bg-white md:rounded-xl md:shadow-sm md:border md:border-slate-200 overflow-hidden">
      <div className="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center shrink-0">
        <h2 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
          <ClipboardDocumentListIcon className="w-5 h-5 text-red-700" />
          Levy Schedule
        </h2>
        <span className="text-xs font-medium bg-slate-200 text-slate-600 px-2 py-0.5 rounded-full">
          {fees.length} items
        </span>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {fees.length === 0 ? (
          <div className="text-center py-10 opacity-50 px-4">
            <TagIcon className="w-12 h-12 mx-auto text-slate-300 mb-2" />
            <p className="text-sm text-slate-500 font-medium">No fees calculated</p>
            <p className="text-xs text-slate-400 mt-1">
              Describe your business to see costs.
            </p>
          </div>
        ) : (
          fees.map((fee, idx) => (
            <div key={idx} className="flex flex-col p-3 rounded-lg border border-slate-200 bg-white hover:border-red-200 hover:shadow-sm transition-all group relative">
              <div className="flex justify-between items-start gap-2 mb-1">
                <div className="flex flex-col">
                  {fee.code && (
                    <span className="text-[10px] font-mono text-slate-400 mb-0.5">#{fee.code}</span>
                  )}
                  <span className="font-semibold text-sm text-slate-800 leading-snug">{fee.name}</span>
                </div>
                <span className="font-bold text-sm text-red-700 whitespace-nowrap bg-red-50 px-2 py-1 rounded">
                  {fee.currency || 'KSh'} {fee.amount.toLocaleString()}
                </span>
              </div>
              
              <div className="flex justify-between items-end mt-1">
                <p className="text-xs text-slate-500 leading-relaxed max-w-[70%]">{fee.description}</p>
                {fee.frequency && (
                  <span className="text-[10px] uppercase tracking-wider font-bold text-slate-500 bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded">
                    {fee.frequency}
                  </span>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      <div className="p-4 bg-red-900 text-white border-t-4 border-red-700 shrink-0">
        <div className="flex justify-between items-center mb-1">
          <span className="text-xs font-medium text-red-200 uppercase tracking-wider">Total Estimated Payable</span>
        </div>
        <div className="flex justify-between items-center mb-4">
          <span className="text-sm text-red-100">Sum of extracted fees</span>
          <span className="text-2xl font-bold tracking-tight">KSh {total.toLocaleString()}</span>
        </div>
        
        {fees.length > 0 && (
          <button 
            onClick={handleExport}
            className="w-full flex items-center justify-center gap-2 py-2 px-4 bg-red-700 hover:bg-red-600 text-white rounded-lg text-sm font-medium transition-colors border border-red-600 shadow-lg shadow-red-950/30"
          >
            <ArrowDownTrayIcon className="w-4 h-4" />
            Download Summary Report
          </button>
        )}
      </div>
    </div>
  );
};

export default FeeList;