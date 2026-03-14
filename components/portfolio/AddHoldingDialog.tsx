'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { createClient } from '@/lib/supabase/client'
import { stockApi } from '@/lib/api/client'
import { toast } from 'sonner'
import { Plus, Search } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { useDebounce } from '@/lib/hooks/useDebounce'

interface AddHoldingDialogProps {
  portfolioId: string
}

export function AddHoldingDialog({ portfolioId }: AddHoldingDialogProps) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [selectedTicker, setSelectedTicker] = useState('')
  const [selectedName, setSelectedName] = useState('')
  const [quantity, setQuantity] = useState('')
  const [avgPrice, setAvgPrice] = useState('')
  const [buyDate, setBuyDate] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const debouncedSearch = useDebounce(search, 300)

  const { data: searchResults } = useQuery({
    queryKey: ['search', debouncedSearch],
    queryFn: () => stockApi.search(debouncedSearch),
    enabled: debouncedSearch.length >= 1 && !selectedTicker,
    staleTime: 30 * 1000,
  })

  function handleSelectTicker(ticker: string, name: string) {
    setSelectedTicker(ticker)
    setSelectedName(name)
    setSearch(ticker)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!selectedTicker) {
      toast.error('Please select a ticker')
      return
    }

    setLoading(true)

    const { error } = await supabase.from('holdings').insert({
      portfolio_id: portfolioId,
      ticker: selectedTicker,
      company_name: selectedName || null,
      quantity: parseFloat(quantity),
      average_buy_price: parseFloat(avgPrice),
      buy_date: buyDate || null,
    })

    if (error) {
      toast.error('Failed to add holding')
      setLoading(false)
      return
    }

    // Also log as a transaction
    await supabase.from('transactions').insert({
      portfolio_id: portfolioId,
      ticker: selectedTicker,
      type: 'BUY',
      quantity: parseFloat(quantity),
      price: parseFloat(avgPrice),
      date: buyDate || new Date().toISOString().split('T')[0],
    })

    toast.success(`${selectedTicker} added to portfolio`)
    setOpen(false)
    resetForm()
    router.refresh()
  }

  function resetForm() {
    setSearch('')
    setSelectedTicker('')
    setSelectedName('')
    setQuantity('')
    setAvgPrice('')
    setBuyDate('')
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o)
        if (!o) resetForm()
      }}
    >
      <DialogTrigger asChild>
        <Button size="sm">
          <Plus className="h-4 w-4" />
          Add Holding
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Add Holding</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Ticker search */}
          <div className="space-y-1.5">
            <Label>Ticker Symbol *</Label>
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4" style={{ color: '#9ca3af' }} />
              <Input
                placeholder="Search ticker or company…"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value)
                  setSelectedTicker('')
                  setSelectedName('')
                }}
                className="pl-8"
              />
            </div>

            {/* Autocomplete results */}
            {searchResults && searchResults.length > 0 && !selectedTicker && (
              <div
                className="rounded-lg border overflow-hidden shadow-lg"
                style={{ backgroundColor: '#222228', borderColor: '#2e2e38' }}
              >
                {searchResults.slice(0, 6).map((r) => (
                  <button
                    key={r.ticker}
                    type="button"
                    className="w-full px-3 py-2 text-left text-sm hover:bg-surface-hover transition-colors flex items-center justify-between"
                    onClick={() => handleSelectTicker(r.ticker, r.name)}
                  >
                    <span className="font-mono font-semibold text-white">{r.ticker}</span>
                    <span className="text-secondary truncate ml-2">{r.name}</span>
                  </button>
                ))}
              </div>
            )}

            {selectedTicker && (
              <p className="text-xs" style={{ color: '#22c55e' }}>
                ✓ {selectedTicker} — {selectedName}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="quantity">Quantity *</Label>
              <Input
                id="quantity"
                type="number"
                placeholder="10"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                min="0.000001"
                step="any"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="avgPrice">Avg Buy Price *</Label>
              <Input
                id="avgPrice"
                type="number"
                placeholder="150.00"
                value={avgPrice}
                onChange={(e) => setAvgPrice(e.target.value)}
                min="0.01"
                step="any"
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="buyDate">Buy Date</Label>
            <Input
              id="buyDate"
              type="date"
              value={buyDate}
              onChange={(e) => setBuyDate(e.target.value)}
              max={new Date().toISOString().split('T')[0]}
            />
          </div>

          <div className="flex gap-3 pt-1">
            <Button type="submit" disabled={loading || !selectedTicker}>
              {loading ? 'Adding…' : 'Add Holding'}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
