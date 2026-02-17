const XLSX = require('xlsx');

// Sample land records for testing
const sampleData = [
    ['LandID', 'Location', 'OwnerAddress', 'DeedCID'],
    [8801, 'Block A, Sector 12, New Delhi', '0xAbC1234567890abcdef1234567890AbCdEf123456', 'QmXoypizjW3WknFiJnKLwHCnL72vedxjQkDDP1mXWo6uco'],
    [8802, 'Plot 7, Green Valley, Mumbai', '0xDeF9876543210fedcba9876543210dEfAbCd567890', 'bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi'],
    [8803, 'Survey No 45, Whitefield, Bangalore', '0x1111222233334444555566667777888899990000', 'QmT5NvUtoM5nWFfrQdVrFtvGfKFmG7AHE8P34isapyhCxX'],
    [8804, 'Khasra 112, Gomti Nagar, Lucknow', '0xAAAABBBBCCCCDDDDEEEEFFFF0000111122223333', 'QmW2WQi7j6c7UgJTarActp7tDNikE4B2qXtFCfLPdsgaTQ'],
    [8805, 'Survey 89, IT Tower, Hyderabad', '0x2222333344445555666677778888999900001111', 'QmZ1a2b3c4d5e6f7g8h9i0j1k2l3m4n5o6p7q8r9s0t'],
    [8806, 'Plot 156, Cyber Park, Pune', '0x3333444455556666777788889999000011112222', 'Qma1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u'],
    [8807, 'Zone 4, Commercial Hub, Gurugram', '0x4444555566667777888899990000111122223333', 'Qmb1c2d3e4f5g6h7i8j9k0l1m2n3o4p5q6r7s8t9u0v'],
    [8808, 'District Record No 234, Chennai', '0x5555666677778888999900001111222233334444', 'Qmc1d2e3f4g5h6i7j8k9l0m1n2o3p4q5r6s7t8u9v0w']
];

// Create a new workbook
const ws = XLSX.utils.aoa_to_sheet(sampleData);

// Set column widths for better readability
ws['!cols'] = [
    { wch: 10 },  // LandID
    { wch: 40 },  // Location
    { wch: 48 },  // OwnerAddress
    { wch: 56 }   // DeedCID
];

const wb = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(wb, ws, 'LandRecords');

// Write the file
XLSX.writeFile(wb, 'LandRecords_Sample.xlsx');
console.log('✅ Sample Excel file generated: LandRecords_Sample.xlsx');
