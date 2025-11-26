import React, { useEffect, useState, useMemo } from 'react';
import axios from 'axios';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, CartesianGrid 
} from 'recharts';

// MUI Imports
import { 
  Container, Typography, Button,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Chip, Dialog, DialogTitle, DialogContent, TextField, DialogActions,
  Box, IconButton, ThemeProvider, createTheme, CssBaseline, Grid
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';

const techTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#00e676', contrastText: '#000' },
    background: { default: '#000000', paper: '#000000' }, 
    text: { primary: '#ffffff', secondary: '#888888' }
  },
  typography: {
    fontFamily: '"Inter", sans-serif',
    h4: { fontWeight: 700, letterSpacing: '-1px' }, 
    button: { textTransform: 'none', fontWeight: 600 }
  },
  components: {
    MuiButton: { styleOverrides: { root: { borderRadius: 0 } } },
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none', backgroundColor: '#000' } } },
    MuiTableCell: { styleOverrides: { root: { borderBottom: '1px solid #222' } } },
    MuiOutlinedInput: { styleOverrides: { root: { borderRadius: 0 }, notchedOutline: { borderColor: '#333' } } }
  },
});

function App() {
  const [leads, setLeads] = useState([]);
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '', company: '', email: '', notes: '', status: 'New', estimated_value: 0
  });

  useEffect(() => { fetchLeads(); }, []);

  const fetchLeads = async () => {
    try {
      const response = await axios.get('http://127.0.0.1:8000/leads/');
      setLeads(response.data);
    } catch (error) { console.error("Error fetching leads:", error); }
  };

  // 1. Calculate Total Pipeline Value
  const totalValue = leads.reduce((sum, lead) => sum + (lead.estimated_value || 0), 0);

  // 2. Prepare Data for the Chart (Group by Status)
  const chartData = useMemo(() => {
    const statuses = ["New", "Contacted", "Won", "Lost"];
    return statuses.map(status => {
      const value = leads
        .filter(l => l.status === status)
        .reduce((sum, l) => sum + (l.estimated_value || 0), 0);
      return { name: status, value: value };
    });
  }, [leads]);

  const handleCreate = async () => {
    try {
      await axios.post('http://127.0.0.1:8000/leads/', formData);
      fetchLeads();
      handleClose();
      setFormData({ name: '', company: '', email: '', notes: '', status: 'New', estimated_value: 0 });
    } catch (error) { console.error(error); }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Delete this lead?")) {
      try {
        await axios.delete(`http://127.0.0.1:8000/leads/${id}`);
        fetchLeads(); 
      } catch (error) { console.error(error); }
    }
  };

  const handleStatusClick = async (lead) => {
    const statuses = ["New", "Contacted", "Won", "Lost"];
    const nextStatus = statuses[(statuses.indexOf(lead.status) + 1) % statuses.length];
    try {
        await axios.patch(`http://127.0.0.1:8000/leads/${lead.id}`, { ...lead, status: nextStatus });
        fetchLeads();
    } catch (error) { console.error(error); }
  };

  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);

  return (
    <ThemeProvider theme={techTheme}>
      <CssBaseline />
      <Container maxWidth="lg" style={{ marginTop: '60px', paddingBottom: '50px' }}>
        
        {/* === HEADER === */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={6} style={{ borderBottom: '1px solid #222', paddingBottom: '20px' }}>
          <Box display="flex" alignItems="center" gap={2}>
            <img src="/logo.jpeg" alt="HF Logo" style={{ height: '50px', width: 'auto' }} onError={(e) => { e.target.style.display = 'none' }} />
            <Box>
                <Typography variant="h5" color="white" style={{ fontWeight: 800, letterSpacing: '-0.5px' }}>
                H.F AUTOMATIONS
                </Typography>
                <Typography variant="caption" style={{ color: '#666', letterSpacing: '2px', fontWeight: 600 }}>
                    INTERNAL DATABASE
                </Typography>
            </Box>
          </Box>
          <Button variant="contained" startIcon={<AddIcon />} onClick={handleOpen} disableElevation style={{ padding: '10px 25px', fontWeight: 'bold' }}>
            NEW ENTRY
          </Button>
        </Box>

        {/* === DASHBOARD GRID (KPI + CHART) === */}
        <Grid container spacing={4} mb={6}>
          
          {/* Left: Total KPI */}
          <Grid item xs={12} md={4}>
            <Box style={{ border: '1px solid #222', height: '300px', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '40px' }}>
              <Typography variant="subtitle2" style={{ color: '#888', letterSpacing: '1px', marginBottom: '10px' }}>
                TOTAL PIPELINE VALUE
              </Typography>
              <Typography variant="h3" style={{ color: '#00e676', fontWeight: 'bold' }}>
                ${totalValue.toLocaleString()}
              </Typography>
              <Typography variant="body2" style={{ color: '#444', marginTop: '10px' }}>
                across {leads.length} active deals
              </Typography>
            </Box>
          </Grid>

          {/* Right: The Chart */}
          <Grid item xs={12} md={8}>
            <Box style={{ border: '1px solid #222', height: '300px', padding: '20px' }}>
              <Typography variant="subtitle2" style={{ color: '#888', letterSpacing: '1px', marginBottom: '20px' }}>
                REVENUE BY STAGE
              </Typography>
              <ResponsiveContainer width="100%" height="80%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#222" vertical={false} />
                  <XAxis 
                    dataKey="name" 
                    stroke="#666" 
                    tick={{fill: '#666', fontSize: 12}} 
                    tickLine={false} 
                    axisLine={false}
                  />
                  <YAxis 
                    stroke="#666" 
                    tick={{fill: '#666', fontSize: 12}} 
                    tickLine={false} 
                    axisLine={false}
                    tickFormatter={(value) => `$${value/1000}k`}
                  />
                  <Tooltip 
                    cursor={{fill: 'rgba(255,255,255,0.05)'}}
                    contentStyle={{ backgroundColor: '#111', border: '1px solid #333', color: '#fff' }}
                    itemStyle={{ color: '#00e676' }}
                    formatter={(value) => [`$${value.toLocaleString()}`, 'Value']}
                  />
                  <Bar dataKey="value" barSize={40} radius={[4, 4, 0, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.name === 'Won' ? '#00e676' : '#333'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </Grid>
        </Grid>

        {/* === DATA TABLE === */}
        <TableContainer style={{ backgroundColor: 'transparent' }}>
          <Table sx={{ minWidth: 650 }}>
            <TableHead>
              <TableRow>
                <TableCell style={{ color: '#666', fontSize: '12px' }}>NAME</TableCell>
                <TableCell style={{ color: '#666', fontSize: '12px' }}>COMPANY</TableCell>
                <TableCell style={{ color: '#666', fontSize: '12px' }}>VALUE</TableCell>
                <TableCell style={{ color: '#666', fontSize: '12px' }}>STATUS</TableCell>
                <TableCell align="right" style={{ color: '#666', fontSize: '12px' }}>ACTIONS</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {leads.map((lead) => (
                <TableRow key={lead.id} sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                  <TableCell style={{ color: 'white', fontWeight: 500 }}>{lead.name}</TableCell>
                  <TableCell style={{ color: '#aaa' }}>{lead.company}</TableCell>
                  <TableCell style={{ color: '#fff', fontWeight: 'bold' }}>${lead.estimated_value?.toLocaleString()}</TableCell>
                  <TableCell>
                    <Chip 
                      label={lead.status} 
                      onClick={() => handleStatusClick(lead)}
                      sx={{
                        borderRadius: '4px', height: '24px', fontSize: '11px',
                        backgroundColor: lead.status === 'Won' ? '#00e676' : 'transparent',
                        color: lead.status === 'Won' ? 'black' : '#888',
                        border: lead.status === 'Won' ? 'none' : '1px solid #333',
                        '&:hover': { border: '1px solid #666' }
                      }}
                    />
                  </TableCell>
                  <TableCell align="right">
                    <IconButton onClick={() => handleDelete(lead.id)} size="small" style={{ color: '#444' }}>
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        <Dialog open={open} onClose={handleClose} PaperProps={{ style: { border: '1px solid #333', borderRadius: 0 } }}>
          <DialogTitle>New Database Entry</DialogTitle>
          <DialogContent>
            <TextField autoFocus margin="dense" label="Name" fullWidth variant="outlined" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} />
            <TextField margin="dense" label="Deal Value ($)" type="number" fullWidth variant="outlined" value={formData.estimated_value} onChange={(e) => setFormData({...formData, estimated_value: parseInt(e.target.value) || 0 })} />
            <TextField margin="dense" label="Company" fullWidth variant="outlined" value={formData.company} onChange={(e) => setFormData({...formData, company: e.target.value})} />
            <TextField margin="dense" label="Email" fullWidth variant="outlined" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} />
            <TextField margin="dense" label="Notes" fullWidth multiline rows={3} variant="outlined" value={formData.notes} onChange={(e) => setFormData({...formData, notes: e.target.value})} />
          </DialogContent>
          <DialogActions style={{ padding: '20px' }}>
            <Button onClick={handleClose} style={{ color: '#666' }}>Cancel</Button>
            <Button onClick={handleCreate} variant="contained" disableElevation>Confirm</Button>
          </DialogActions>
        </Dialog>
      </Container>
    </ThemeProvider>
  );
}

export default App;