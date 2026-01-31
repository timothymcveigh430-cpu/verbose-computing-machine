"use client"

import React from "react"

import { useState, useEffect, useCallback } from "react"
import { 
  Wallet, Target, PiggyBank, Plus, Trash2, TrendingUp, Calendar, 
  CheckCircle, AlertCircle, Edit, Plane, Home, Car, GraduationCap, 
  Heart, Shield, Sparkles, ArrowUpRight, ArrowDownRight, Clock,
  DollarSign, Percent, BarChart3, RefreshCw, ChevronRight, Settings
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useBanking } from "@/lib/banking-context"
import { useToast } from "@/hooks/use-toast"

const goalIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  General: Target,
  Emergency: Shield,
  Travel: Plane,
  Home: Home,
  Car: Car,
  Education: GraduationCap,
  Retirement: TrendingUp,
  Wedding: Heart,
  Health: Heart,
}

export function PlanTrackView() {
  const {
    calculateSpending,
    getSpendingByCategory,
    savingsGoals,
    updateSavingsGoal,
    addSavingsGoal,
    deleteSavingsGoal,
    accounts,
    transactions,
    addTransaction,
  } = useBanking()
  const { toast } = useToast()

  const [addGoalOpen, setAddGoalOpen] = useState(false)
  const [addAmountOpen, setAddAmountOpen] = useState(false)
  const [editGoalOpen, setEditGoalOpen] = useState(false)
  const [goalDetailsOpen, setGoalDetailsOpen] = useState(false)
  const [selectedGoalId, setSelectedGoalId] = useState<string | null>(null)
  const [customAmount, setCustomAmount] = useState("")
  const [withdrawMode, setWithdrawMode] = useState(false)
  const [autoSaveEnabled, setAutoSaveEnabled] = useState(false)
  const [autoSaveAmount, setAutoSaveAmount] = useState("50")
  const [autoSaveFrequency, setAutoSaveFrequency] = useState("weekly")

  const [newGoalName, setNewGoalName] = useState("")
  const [newGoalTarget, setNewGoalTarget] = useState("")
  const [newGoalCategory, setNewGoalCategory] = useState("General")
  const [newGoalDeadline, setNewGoalDeadline] = useState("")
  const [newGoalPriority, setNewGoalPriority] = useState("medium")
  const [newGoalNotes, setNewGoalNotes] = useState("")
  
  // Real-time sync simulation
  const [lastSync, setLastSync] = useState(new Date())
  const [isSyncing, setIsSyncing] = useState(false)
  
  // Auto-refresh data every 30 seconds for real-time feel
  useEffect(() => {
    const interval = setInterval(() => {
      setLastSync(new Date())
    }, 30000)
    return () => clearInterval(interval)
  }, [])
  
  const handleSync = useCallback(() => {
    setIsSyncing(true)
    setTimeout(() => {
      setIsSyncing(false)
      setLastSync(new Date())
      toast({
        title: "Synced",
        description: "Your savings data is up to date",
      })
    }, 1000)
  }, [toast])

  const currentMonth = new Date().getMonth()
  const currentYear = new Date().getFullYear()

  const monthlySpending = calculateSpending(currentMonth, currentYear)
  const spendingByCategory = getSpendingByCategory(currentMonth, currentYear)
  const totalBudget = 20000
  const spendingPercentage = Math.min((monthlySpending / totalBudget) * 100, 100)

  const totalSavingsTarget = savingsGoals.reduce((acc, g) => acc + g.targetAmount, 0)
  const totalSavingsCurrent = savingsGoals.reduce((acc, g) => acc + g.currentAmount, 0)
  const overallSavingsPercentage = totalSavingsTarget > 0 ? (totalSavingsCurrent / totalSavingsTarget) * 100 : 0

  const categoryColors: Record<string, string> = {
    "Food & Drink": "bg-orange-500",
    "Bills & Utilities": "bg-blue-500",
    Shopping: "bg-purple-500",
    Entertainment: "bg-pink-500",
    Transportation: "bg-green-500",
    Transfers: "bg-gray-500",
    Income: "bg-emerald-500",
    Savings: "bg-cyan-500",
  }

  const totalBalance = accounts.reduce((acc, a) => acc + (a.balance ?? 0), 0)

  const handleAddToGoal = (goalId: string, amount: number) => {
    const goal = savingsGoals.find((g) => g.id === goalId)
    if (!goal) return

    if (amount > totalBalance) {
      toast({
        title: "Insufficient Funds",
        description: "You don't have enough balance for this contribution.",
        variant: "destructive",
      })
      return
    }

    updateSavingsGoal(goalId, amount)
    toast({
      title: "Contribution Added",
      description: `€${amount.toFixed(2)} added to ${goal.name}`,
    })
    setAddAmountOpen(false)
    setCustomAmount("")
  }

  const handleCreateGoal = () => {
    if (!newGoalName || !newGoalTarget || !newGoalDeadline) {
      toast({
        title: "Missing Information",
        description: "Please fill in all fields",
        variant: "destructive",
      })
      return
    }

    addSavingsGoal({
      name: newGoalName,
      targetAmount: Number(newGoalTarget),
      currentAmount: 0,
      deadline: newGoalDeadline,
      category: newGoalCategory,
    })

    toast({
      title: "Goal Created",
      description: `${newGoalName} savings goal has been created`,
    })

    setNewGoalName("")
    setNewGoalTarget("")
    setNewGoalCategory("General")
    setNewGoalDeadline("")
    setAddGoalOpen(false)
  }

  const handleDeleteGoal = (goalId: string, goalName: string) => {
    deleteSavingsGoal(goalId)
    toast({
      title: "Goal Deleted",
      description: `${goalName} has been removed`,
    })
  }

  const openAddAmount = (goalId: string) => {
    setSelectedGoalId(goalId)
    setAddAmountOpen(true)
  }

  // Calculate monthly savings rate
  const thisMonthSavings = savingsGoals.reduce((acc, goal) => {
    // Simulate monthly contribution tracking
    return acc + (goal.currentAmount * 0.1) // 10% represents this month's contribution
  }, 0)
  
  const completedGoals = savingsGoals.filter(g => g.currentAmount >= g.targetAmount).length
  const activeGoals = savingsGoals.filter(g => g.currentAmount < g.targetAmount).length
  const urgentGoals = savingsGoals.filter(g => {
    const daysLeft = Math.ceil((new Date(g.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
    return daysLeft <= 30 && g.currentAmount < g.targetAmount
  }).length

  const handleWithdrawFromGoal = (goalId: string, amount: number) => {
    const goal = savingsGoals.find((g) => g.id === goalId)
    if (!goal) return

    if (amount > goal.currentAmount) {
      toast({
        title: "Insufficient Savings",
        description: "You cannot withdraw more than the current balance.",
        variant: "destructive",
      })
      return
    }

    updateSavingsGoal(goalId, -amount)
    toast({
      title: "Withdrawal Successful",
      description: `$${amount.toFixed(2)} withdrawn from ${goal.name}`,
    })
    setAddAmountOpen(false)
    setCustomAmount("")
    setWithdrawMode(false)
  }

  const openGoalDetails = (goalId: string) => {
    setSelectedGoalId(goalId)
    setGoalDetailsOpen(true)
  }

  return (
    <div className="space-y-6 pb-24">
      {/* Sync Status Bar */}
      <div className="flex items-center justify-between text-xs text-muted-foreground bg-muted/30 p-2 rounded-lg">
        <span className="flex items-center gap-1">
          <Clock className="h-3 w-3" />
          Last synced: {lastSync.toLocaleTimeString()}
        </span>
        <Button 
          variant="ghost" 
          size="sm" 
          className="h-6 text-xs"
          onClick={handleSync}
          disabled={isSyncing}
        >
          <RefreshCw className={`h-3 w-3 mr-1 ${isSyncing ? "animate-spin" : ""}`} />
          {isSyncing ? "Syncing..." : "Sync"}
        </Button>
      </div>

      {/* Quick Stats Row */}
      <div className="grid grid-cols-4 gap-2">
        <Card className="p-3 text-center">
          <p className="text-2xl font-bold text-[#0a4fa6]">{savingsGoals.length}</p>
          <p className="text-[10px] text-muted-foreground">Total Goals</p>
        </Card>
        <Card className="p-3 text-center">
          <p className="text-2xl font-bold text-green-600">{completedGoals}</p>
          <p className="text-[10px] text-muted-foreground">Completed</p>
        </Card>
        <Card className="p-3 text-center">
          <p className="text-2xl font-bold text-blue-600">{activeGoals}</p>
          <p className="text-[10px] text-muted-foreground">Active</p>
        </Card>
        <Card className="p-3 text-center">
          <p className="text-2xl font-bold text-amber-600">{urgentGoals}</p>
          <p className="text-[10px] text-muted-foreground">Due Soon</p>
        </Card>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="chase-card-shadow border-0">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Spending This Month</CardTitle>
            <Wallet className="h-4 w-4 text-[#0a4fa6]" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${monthlySpending.toLocaleString("en-US", { minimumFractionDigits: 2 })}
            </div>
            <p className="text-xs text-muted-foreground">
              of ${totalBudget.toLocaleString("en-US", { minimumFractionDigits: 2 })} budget
            </p>
            <Progress value={spendingPercentage} className="mt-4" />
            <div className="flex justify-between text-xs text-muted-foreground mt-2">
              <span>{spendingPercentage.toFixed(1)}% used</span>
              <span className={spendingPercentage > 80 ? "text-red-500" : "text-green-500"}>
                ${(totalBudget - monthlySpending).toLocaleString("en-US", { minimumFractionDigits: 2 })} left
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="chase-card-shadow border-0 bg-gradient-to-br from-[#0a4fa6]/5 to-transparent">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Savings Goals</CardTitle>
            <PiggyBank className="h-4 w-4 text-[#0a4fa6]" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-[#0a4fa6]">
              ${totalSavingsCurrent.toLocaleString("en-US", { minimumFractionDigits: 2 })}
            </div>
            <p className="text-xs text-muted-foreground">
              of ${totalSavingsTarget.toLocaleString("en-US", { minimumFractionDigits: 2 })} target
            </p>
            <Progress value={overallSavingsPercentage} className="mt-4 [&>div]:bg-[#0a4fa6]" />
            <div className="flex justify-between text-xs text-muted-foreground mt-2">
              <span>{overallSavingsPercentage.toFixed(1)}% achieved</span>
              <span className="text-[#0a4fa6] font-medium">
                ${(totalSavingsTarget - totalSavingsCurrent).toLocaleString("en-US", { minimumFractionDigits: 2 })} to go
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Auto-Save Feature */}
      <Card className="p-4 chase-card-shadow border-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-[#0a4fa6]/10 flex items-center justify-center">
              <Sparkles className="h-5 w-5 text-[#0a4fa6]" />
            </div>
            <div>
              <h3 className="font-semibold">Autosave</h3>
              <p className="text-xs text-muted-foreground">Automatically save money to your goals</p>
            </div>
          </div>
          <Switch 
            checked={autoSaveEnabled} 
            onCheckedChange={setAutoSaveEnabled}
          />
        </div>
        {autoSaveEnabled && (
          <div className="mt-4 pt-4 border-t space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">Amount</Label>
                <Select value={autoSaveAmount} onValueChange={setAutoSaveAmount}>
                  <SelectTrigger className="h-9">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="25">$25</SelectItem>
                    <SelectItem value="50">$50</SelectItem>
                    <SelectItem value="100">$100</SelectItem>
                    <SelectItem value="250">$250</SelectItem>
                    <SelectItem value="500">$500</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Frequency</Label>
                <Select value={autoSaveFrequency} onValueChange={setAutoSaveFrequency}>
                  <SelectTrigger className="h-9">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="daily">Daily</SelectItem>
                    <SelectItem value="weekly">Weekly</SelectItem>
                    <SelectItem value="biweekly">Bi-weekly</SelectItem>
                    <SelectItem value="monthly">Monthly</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              Next auto-save: Tomorrow at 9:00 AM - ${autoSaveAmount} to your primary goal
            </p>
          </div>
        )}
      </Card>

      {/* Savings Goals Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold flex items-center gap-2">
            <Target className="h-5 w-5 text-[#0a4fa6]" />
            Savings Goals
          </h3>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" className="bg-transparent" onClick={() => setAddGoalOpen(true)}>
              <Plus className="h-4 w-4 mr-1" />
              Add Goal
            </Button>
          </div>
        </div>

        {savingsGoals.length === 0 ? (
          <Card className="p-8 text-center chase-card-shadow border-0">
            <div className="h-16 w-16 mx-auto rounded-full bg-[#0a4fa6]/10 flex items-center justify-center mb-4">
              <Target className="h-8 w-8 text-[#0a4fa6]" />
            </div>
            <h4 className="font-semibold mb-1">No savings goals yet</h4>
            <p className="text-sm text-muted-foreground mb-4">Start your savings journey by creating your first goal</p>
            <div className="flex flex-col gap-2">
              <Button className="bg-[#0a4fa6]" onClick={() => setAddGoalOpen(true)}>
                <Plus className="h-4 w-4 mr-1" />
                Create First Goal
              </Button>
              <div className="grid grid-cols-3 gap-2 mt-2">
                {["Emergency Fund", "Vacation", "New Car"].map((suggestion) => (
                  <Button 
                    key={suggestion}
                    variant="outline" 
                    size="sm"
                    className="text-xs bg-transparent"
                    onClick={() => {
                      setNewGoalName(suggestion)
                      setNewGoalCategory(suggestion === "Emergency Fund" ? "Emergency" : suggestion === "Vacation" ? "Travel" : "Car")
                      setAddGoalOpen(true)
                    }}
                  >
                    {suggestion}
                  </Button>
                ))}
              </div>
            </div>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {savingsGoals.map((goal) => {
              const percentage = Math.min((goal.currentAmount / goal.targetAmount) * 100, 100)
              const remaining = Math.max(goal.targetAmount - goal.currentAmount, 0)
              const isComplete = goal.currentAmount >= goal.targetAmount
              const daysLeft = Math.ceil((new Date(goal.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
              const isUrgent = daysLeft <= 30 && !isComplete
              const dailyNeeded = daysLeft > 0 ? remaining / daysLeft : 0
              const GoalIcon = goalIcons[goal.category] || Target

              return (
                <Card 
                  key={goal.id} 
                  className={`p-4 chase-card-shadow border-0 cursor-pointer hover:shadow-lg transition-all duration-200 ${isComplete ? "bg-green-50 border-green-200" : isUrgent ? "bg-amber-50 border-amber-200" : ""}`}
                  onClick={() => openGoalDetails(goal.id)}
                >
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-2">
                      <div className={`h-10 w-10 rounded-full flex items-center justify-center ${isComplete ? "bg-green-100" : "bg-[#0a4fa6]/10"}`}>
                        <GoalIcon className={`h-5 w-5 ${isComplete ? "text-green-600" : "text-[#0a4fa6]"}`} />
                      </div>
                      <div>
                        <h4 className="font-medium">{goal.name}</h4>
                        <p className="text-xs text-muted-foreground">{goal.category}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      {isComplete && <CheckCircle className="h-4 w-4 text-green-600" />}
                      {isUrgent && !isComplete && <AlertCircle className="h-4 w-4 text-amber-600" />}
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-6 w-6 text-muted-foreground hover:text-destructive"
                        onClick={(e) => {
                          e.stopPropagation()
                          handleDeleteGoal(goal.id, goal.name)
                        }}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Progress 
                      value={percentage} 
                      className={`h-2 ${isComplete ? "[&>div]:bg-green-600" : isUrgent ? "[&>div]:bg-amber-500" : "[&>div]:bg-[#0a4fa6]"}`} 
                    />
                    <div className="flex justify-between text-sm">
                      <span className="font-semibold">
                        ${goal.currentAmount.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                      </span>
                      <span className="text-muted-foreground">
                        ${goal.targetAmount.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>
                        {isComplete
                          ? "Goal reached!"
                          : `$${remaining.toLocaleString("en-US", { minimumFractionDigits: 0 })} to go`}
                      </span>
                      <span className={`flex items-center gap-1 ${daysLeft <= 0 ? "text-red-500" : daysLeft <= 30 ? "text-amber-500" : ""}`}>
                        <Calendar className="h-3 w-3" />
                        {daysLeft > 0 ? `${daysLeft}d left` : "Overdue"}
                      </span>
                    </div>
                    {!isComplete && dailyNeeded > 0 && (
                      <p className="text-[10px] text-muted-foreground mt-1">
                        Save ${dailyNeeded.toFixed(2)}/day to reach goal
                      </p>
                    )}
                  </div>
                  {!isComplete && (
                    <div className="flex gap-2 mt-3">
                      <Button
                        size="sm"
                        className="flex-1 bg-[#0a4fa6] hover:bg-[#083d82]"
                        onClick={(e) => {
                          e.stopPropagation()
                          setWithdrawMode(false)
                          openAddAmount(goal.id)
                        }}
                      >
                        <Plus className="h-4 w-4 mr-1" />
                        Add
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="flex-1 bg-transparent"
                        onClick={(e) => {
                          e.stopPropagation()
                          setWithdrawMode(true)
                          openAddAmount(goal.id)
                        }}
                      >
                        <ArrowUpRight className="h-4 w-4 mr-1" />
                        Withdraw
                      </Button>
                    </div>
                  )}
                  {isComplete && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="w-full mt-3 bg-transparent border-green-600 text-green-600"
                      onClick={(e) => {
                        e.stopPropagation()
                        toast({
                          title: "Congratulations!",
                          description: `You've reached your ${goal.name} goal!`,
                        })
                      }}
                    >
                      <CheckCircle className="h-4 w-4 mr-1" />
                      Goal Complete
                    </Button>
                  )}
                </Card>
              )
            })}
          </div>
        )}
      </div>

      {/* Spending by Category */}
      <div className="space-y-4">
        <h3 className="font-semibold">Spending by Category</h3>
        <div className="space-y-4">
          {spendingByCategory.length > 0 ? (
            spendingByCategory
              .sort((a, b) => b.amount - a.amount)
              .map((item, index) => {
                const percentage = monthlySpending > 0 ? (item.amount / monthlySpending) * 100 : 0
                return (
                  <Card key={index} className="p-4 chase-card-shadow border-0">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <div className={`h-3 w-3 rounded-full ${categoryColors[item.category] || "bg-gray-400"}`} />
                        <span className="font-medium">{item.category}</span>
                      </div>
                      <span className="font-bold">
                        €{item.amount.toLocaleString("de-DE", { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                    <Progress value={percentage} className="h-2" />
                    <p className="text-xs text-muted-foreground mt-1">{percentage.toFixed(1)}% of total spending</p>
                  </Card>
                )
              })
          ) : (
            <Card className="p-6 text-center chase-card-shadow border-0">
              <Wallet className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
              <p className="text-muted-foreground">No spending data for this month yet</p>
            </Card>
          )}
        </div>
      </div>

      {/* Add Goal Dialog */}
      <Dialog open={addGoalOpen} onOpenChange={setAddGoalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Savings Goal</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Goal Name</Label>
              <Input
                placeholder="e.g., Emergency Fund, Vacation"
                value={newGoalName}
                onChange={(e) => setNewGoalName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Target Amount (€)</Label>
              <Input
                type="number"
                placeholder="5000"
                value={newGoalTarget}
                onChange={(e) => setNewGoalTarget(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Category</Label>
              <Select value={newGoalCategory} onValueChange={setNewGoalCategory}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="General">General</SelectItem>
                  <SelectItem value="Emergency">Emergency Fund</SelectItem>
                  <SelectItem value="Travel">Travel</SelectItem>
                  <SelectItem value="Home">Home</SelectItem>
                  <SelectItem value="Car">Car</SelectItem>
                  <SelectItem value="Education">Education</SelectItem>
                  <SelectItem value="Retirement">Retirement</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Target Date</Label>
              <Input
                type="date"
                value={newGoalDeadline}
                onChange={(e) => setNewGoalDeadline(e.target.value)}
                min={new Date().toISOString().split("T")[0]}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddGoalOpen(false)}>
              Cancel
            </Button>
            <Button className="bg-[#0a4fa6]" onClick={handleCreateGoal}>
              Create Goal
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

{/* Add/Withdraw Amount Dialog */}
  <Dialog open={addAmountOpen} onOpenChange={(open) => {
    setAddAmountOpen(open)
    if (!open) setWithdrawMode(false)
  }}>
  <DialogContent>
  <DialogHeader>
  <DialogTitle>{withdrawMode ? "Withdraw from" : "Add to"} Savings Goal</DialogTitle>
  </DialogHeader>
          <div className="space-y-4 py-4">
            {(() => {
              const selectedGoal = savingsGoals.find(g => g.id === selectedGoalId)
              const maxWithdraw = selectedGoal?.currentAmount || 0
              const maxAmount = withdrawMode ? maxWithdraw : totalBalance
              
              return (
                <>
                  <div className="p-3 bg-muted/50 rounded-lg">
                    <p className="text-sm">
                      {withdrawMode ? (
                        <>Available to withdraw: <span className="font-semibold">${maxWithdraw.toLocaleString("en-US", { minimumFractionDigits: 2 })}</span></>
                      ) : (
                        <>Available balance: <span className="font-semibold">${totalBalance.toLocaleString("en-US", { minimumFractionDigits: 2 })}</span></>
                      )}
                    </p>
                    {selectedGoal && (
                      <p className="text-xs text-muted-foreground mt-1">
                        Goal: {selectedGoal.name} - ${selectedGoal.currentAmount.toLocaleString()} / ${selectedGoal.targetAmount.toLocaleString()}
                      </p>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-4 gap-2">
                    {[25, 50, 100, 250].map((amount) => (
                      <Button
                        key={amount}
                        variant={customAmount === amount.toString() ? "default" : "outline"}
                        className={customAmount === amount.toString() ? "bg-[#0a4fa6]" : "bg-transparent"}
                        onClick={() => setCustomAmount(amount.toString())}
                        disabled={amount > maxAmount}
                      >
                        ${amount}
                      </Button>
                    ))}
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Custom Amount</Label>
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          type="number"
                          placeholder="0.00"
                          value={customAmount}
                          onChange={(e) => setCustomAmount(e.target.value)}
                          className="pl-8"
                          max={maxAmount}
                        />
                      </div>
                      <Button
                        className={withdrawMode ? "bg-amber-600 hover:bg-amber-700" : "bg-[#0a4fa6] hover:bg-[#083d82]"}
                        onClick={() => {
                          if (selectedGoalId && customAmount) {
                            if (withdrawMode) {
                              handleWithdrawFromGoal(selectedGoalId, Number(customAmount))
                            } else {
                              handleAddToGoal(selectedGoalId, Number(customAmount))
                            }
                          }
                        }}
                        disabled={!customAmount || Number(customAmount) <= 0 || Number(customAmount) > maxAmount}
                      >
                        {withdrawMode ? "Withdraw" : "Add"}
                      </Button>
                    </div>
                    {customAmount && Number(customAmount) > maxAmount && (
                      <p className="text-xs text-red-500">
                        {withdrawMode ? "Amount exceeds available savings" : "Amount exceeds available balance"}
                      </p>
                    )}
                  </div>
                </>
              )
            })()}
          </div>
        </DialogContent>
      </Dialog>

      {/* Goal Details Dialog */}
      <Dialog open={goalDetailsOpen} onOpenChange={setGoalDetailsOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Goal Details</DialogTitle>
          </DialogHeader>
          {(() => {
            const goal = savingsGoals.find(g => g.id === selectedGoalId)
            if (!goal) return null
            
            const percentage = Math.min((goal.currentAmount / goal.targetAmount) * 100, 100)
            const remaining = Math.max(goal.targetAmount - goal.currentAmount, 0)
            const isComplete = goal.currentAmount >= goal.targetAmount
            const daysLeft = Math.ceil((new Date(goal.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
            const dailyNeeded = daysLeft > 0 ? remaining / daysLeft : 0
            const weeklyNeeded = dailyNeeded * 7
            const monthlyNeeded = dailyNeeded * 30
            const GoalIcon = goalIcons[goal.category] || Target
            
            return (
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className={`h-14 w-14 rounded-full flex items-center justify-center ${isComplete ? "bg-green-100" : "bg-[#0a4fa6]/10"}`}>
                    <GoalIcon className={`h-7 w-7 ${isComplete ? "text-green-600" : "text-[#0a4fa6]"}`} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">{goal.name}</h3>
                    <p className="text-sm text-muted-foreground">{goal.category}</p>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Progress</span>
                    <span className="font-semibold">{percentage.toFixed(1)}%</span>
                  </div>
                  <Progress value={percentage} className={`h-3 ${isComplete ? "[&>div]:bg-green-600" : "[&>div]:bg-[#0a4fa6]"}`} />
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Saved</span>
                    <span className="font-semibold">${goal.currentAmount.toLocaleString("en-US", { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Target</span>
                    <span>${goal.targetAmount.toLocaleString("en-US", { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Remaining</span>
                    <span className="text-[#0a4fa6]">${remaining.toLocaleString("en-US", { minimumFractionDigits: 2 })}</span>
                  </div>
                </div>
                
                <div className="p-3 bg-muted/50 rounded-lg space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      Deadline
                    </span>
                    <span>{new Date(goal.deadline).toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Days Left</span>
                    <span className={daysLeft <= 30 ? "text-amber-600 font-semibold" : ""}>{daysLeft > 0 ? daysLeft : "Overdue"}</span>
                  </div>
                </div>
                
                {!isComplete && daysLeft > 0 && (
                  <div className="p-3 bg-[#0a4fa6]/5 rounded-lg">
                    <p className="text-sm font-medium mb-2">To reach your goal:</p>
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div>
                        <p className="text-lg font-bold text-[#0a4fa6]">${dailyNeeded.toFixed(0)}</p>
                        <p className="text-xs text-muted-foreground">per day</p>
                      </div>
                      <div>
                        <p className="text-lg font-bold text-[#0a4fa6]">${weeklyNeeded.toFixed(0)}</p>
                        <p className="text-xs text-muted-foreground">per week</p>
                      </div>
                      <div>
                        <p className="text-lg font-bold text-[#0a4fa6]">${monthlyNeeded.toFixed(0)}</p>
                        <p className="text-xs text-muted-foreground">per month</p>
                      </div>
                    </div>
                  </div>
                )}
                
                <div className="flex gap-2">
                  <Button 
                    className="flex-1 bg-[#0a4fa6]"
                    onClick={() => {
                      setGoalDetailsOpen(false)
                      setWithdrawMode(false)
                      openAddAmount(goal.id)
                    }}
                    disabled={isComplete}
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Add Money
                  </Button>
                  <Button 
                    variant="outline" 
                    className="flex-1 bg-transparent"
                    onClick={() => {
                      setGoalDetailsOpen(false)
                      setWithdrawMode(true)
                      openAddAmount(goal.id)
                    }}
                    disabled={goal.currentAmount <= 0}
                  >
                    <ArrowUpRight className="h-4 w-4 mr-1" />
                    Withdraw
                  </Button>
                </div>
                
                <Button 
                  variant="outline" 
                  className="w-full bg-transparent border-destructive text-destructive hover:bg-destructive/10"
                  onClick={() => {
                    handleDeleteGoal(goal.id, goal.name)
                    setGoalDetailsOpen(false)
                  }}
                >
                  <Trash2 className="h-4 w-4 mr-1" />
                  Delete Goal
                </Button>
              </div>
            )
          })()}
        </DialogContent>
      </Dialog>
    </div>
  )
}
