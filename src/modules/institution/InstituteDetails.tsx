import { useState, type ReactNode } from 'react'
import Box from '@mui/material/Box'
import Link from '@mui/material/Link'
import Paper from '@mui/material/Paper'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import Typography from '@mui/material/Typography'
import { Table } from '../../components'
import type { Institute } from '../../interfaces/institution.interface'

// A small titled block of "label: value" lines. Empty values show a dash.
function InfoCard({ title, lines }: { title: string; lines: [string, ReactNode][] }) {
  return (
    <Paper sx={{ p: 2, borderRadius: '12px' }}>
      <Typography sx={{ mb: 1, fontSize: 14, fontWeight: 700 }}>{title}</Typography>
      {lines.map(([label, value]) => (
        <Box key={label} sx={{ display: 'grid', gridTemplateColumns: '110px 1fr', gap: 1, py: 0.4, fontSize: 13 }}>
          <Box sx={{ color: 'text.secondary' }}>{label}</Box>
          <Box sx={{ overflowWrap: 'anywhere' }}>{value || '—'}</Box>
        </Box>
      ))}
    </Paper>
  )
}

// Everything about one institute, split into tabs
function InstituteDetails({ institute }: { institute: Institute }) {
  const [tab, setTab] = useState('overview')
  const info = institute.profile
  const text = (key: string) => (info[key] ? String(info[key]) : '')
  const website = text('webSt')

  const contact = (title: string, prefix: string) => (
    <InfoCard
      title={title}
      lines={[
        ['Name', text(`${prefix}CntctNm`)],
        ['Phone', text(`${prefix}CntctNum`)],
        ['Email', text(`${prefix}CntctMail`)],
      ]}
    />
  )

  return (
    <>
      <Tabs value={tab} onChange={(_, value) => setTab(value)} variant="scrollable" sx={{ mb: 2, borderBottom: 1, borderColor: 'divider' }}>
        <Tab value="overview" label="Overview" />
        <Tab value="departments" label={`Departments (${institute.departments.length})`} />
        <Tab value="programs" label={`Programs (${institute.programs.length})`} />
        <Tab value="campuses" label={`Campuses (${institute.campuses.length})`} />
        <Tab value="staff" label={`Staff (${institute.staff})`} />
      </Tabs>

      {tab === 'overview' && (
        <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))' }}>
          <InfoCard
            title="General"
            lines={[
              ['Description', text('insDesc')],
              ['Accredited by', text('acrtdBy')],
              ['Working days', (info.wrkDys as string[] | undefined)?.map((day) => day.slice(0, 3)).join(', ')],
            ]}
          />
          <InfoCard
            title="Address and contact"
            lines={[
              ['Address', [text('addr1'), text('addr2'), text('addr3')].filter(Boolean).join(', ')],
              ['PIN code', text('pnCd')],
              ['Phone', text('cntctNum')],
              ['Email', text('email')],
              // Only real web addresses become links
              ['Website', /^https?:\/\//i.test(website) ? <Link href={website} target="_blank" rel="noreferrer">{website}</Link> : website],
            ]}
          />
          {contact('Admission contact', 'adm')}
          {contact('Billing contact', 'bill')}
          {contact('Examination contact', 'xm')}
          {contact('General contact', 'gn')}
        </Box>
      )}

      {tab === 'departments' && (
        <Table
          columns={[
            { key: 'name', label: 'Department' },
            { key: 'code', label: 'Code' },
          ]}
          rows={institute.departments}
          getRowId={(row) => row._id}
          emptyMessage="No departments"
        />
      )}

      {tab === 'programs' && (
        <Table
          columns={[
            { key: 'name', label: 'Program' },
            { key: 'code', label: 'Code' },
            { key: 'degree', label: 'Degree' },
            { key: 'duration', label: 'Years', align: 'right' },
          ]}
          rows={institute.programs}
          getRowId={(row) => row._id}
          emptyMessage="No programs"
        />
      )}

      {tab === 'campuses' && (
        <Table
          columns={[{ key: 'name', label: 'Campus' }]}
          rows={institute.campuses}
          getRowId={(row) => row._id}
          emptyMessage="No campuses"
        />
      )}

      {tab === 'staff' && (
        <Table
          columns={[
            { key: 'role', label: 'Role', render: (row) => <Box sx={{ textTransform: 'capitalize' }}>{row.role}</Box> },
            { key: 'count', label: 'Staff', align: 'right' },
          ]}
          rows={institute.staffByRole}
          getRowId={(row) => row.role}
          emptyMessage="No staff"
        />
      )}
    </>
  )
}

export default InstituteDetails
