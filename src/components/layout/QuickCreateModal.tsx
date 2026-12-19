import { useEffect, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useNexoraStore } from '@/store/useNexoraStore'
import { useToast } from '@/app/providers/ToastProvider'
import { canAccessModule } from '@/lib/permissions'

const taskSchema = z.object({
  title: z.string().min(3, 'Enter a short action title'),
  description: z.string().min(5, 'Add a brief description'),
  clientId: z.string().min(1),
  module: z.enum(['projects', 'clients', 'finance', 'hiring', 'sales']),
  waitingOn: z.enum(['us', 'client']),
  priority: z.enum(['Low', 'Medium', 'High', 'Urgent']),
  dueDate: z.string().min(1),
})

type TaskForm = z.infer<typeof taskSchema>

const projectSchema = z.object({
  name: z.string().min(3, 'Project name is required'),
  clientId: z.string().min(1, 'Select a client'),
  budget: z.number().min(1000, 'Budget must be at least $1,000'),
  deadline: z.string().min(1, 'Select a deadline'),
  nextMilestone: z.string().min(3, 'Add the first milestone'),
})

type ProjectForm = z.infer<typeof projectSchema>

export function QuickCreateModal({
  open,
  onOpenChange,
  defaultClientId,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  defaultClientId?: string
}) {
  const [tab, setTab] = useState<'task' | 'project'>('task')
  const clients = useNexoraStore((s) => s.clients)
  const activeRole = useNexoraStore((s) => s.activeRole)
  const addAttentionItem = useNexoraStore((s) => s.addAttentionItem)
  const addProject = useNexoraStore((s) => s.addProject)
  const { toast } = useToast()

  const allowedTaskModules = useMemo(
    () =>
      (['clients', 'projects', 'finance', 'hiring', 'sales'] as const).filter((m) =>
        canAccessModule(activeRole, m),
      ),
    [activeRole],
  )

  const taskForm = useForm<TaskForm>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: '',
      description: '',
      clientId: defaultClientId ?? clients[0]?.id ?? 'cli-acme',
      module: allowedTaskModules[0] ?? 'projects',
      waitingOn: 'us',
      priority: 'High',
      dueDate: '2026-12-23',
    },
  })

  useEffect(() => {
    const currentModule = taskForm.getValues('module')
    if (!allowedTaskModules.includes(currentModule) && allowedTaskModules[0]) {
      taskForm.setValue('module', allowedTaskModules[0])
    }
    if (defaultClientId) {
      taskForm.setValue('clientId', defaultClientId)
    }
  }, [activeRole, open, defaultClientId, allowedTaskModules, taskForm])

  const projectForm = useForm<ProjectForm>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      name: '',
      clientId: defaultClientId ?? clients[0]?.id ?? 'cli-acme',
      budget: 50000,
      deadline: '2027-02-28',
      nextMilestone: 'Discovery & technical blueprint',
    },
  })

  const submitTask = (values: TaskForm) => {
    const client = clients.find((c) => c.id === values.clientId)
    addAttentionItem({
      title: values.title,
      description: values.description,
      clientId: values.clientId,
      module: values.module,
      waitingOn: values.waitingOn,
      priority: values.priority,
      dueDate: values.dueDate,
      relatedPerson: client?.primaryContact ?? 'Alex Morgan',
      ownerId: 'tm-alex',
      relatedRoute: `/clients/${values.clientId}/meeting-prep`,
      actionLabel: values.waitingOn === 'client' ? 'Follow up' : 'Open task',
    })
    toast({
      title: 'Action item created',
      description: `Added to ${values.waitingOn === 'client' ? 'Waiting on Client' : 'Waiting on Us'}.`,
      variant: 'success',
    })
    taskForm.reset()
    onOpenChange(false)
  }

  const submitProject = (values: ProjectForm) => {
    const created = addProject({
      name: values.name,
      clientId: values.clientId,
      managerId: 'tm-david',
      description: `New initiative launched via Quick Create for ${clients.find((c) => c.id === values.clientId)?.name ?? 'client'}.`,
      status: 'Active',
      priority: 'Medium',
      progress: 50,
      budget: values.budget,
      startDate: '2026-12-19',
      deadline: values.deadline,
      nextMilestone: values.nextMilestone,
      teamIds: ['tm-david', 'tm-maya'],
      tags: ['New', 'Delivery'],
    })
    toast({
      title: `Project ${created.code} created`,
      description: `${values.name} is now live in Projects.`,
      variant: 'success',
    })
    projectForm.reset()
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Quick Create</DialogTitle>
          <DialogDescription>
            Create a follow-up task or launch a new project connected to your workspace data.
          </DialogDescription>
        </DialogHeader>

        <Tabs value={tab} onValueChange={(v) => setTab(v as 'task' | 'project')}>
          <TabsList className="w-full">
            <TabsTrigger value="task" className="flex-1">
              Action Item / Task
            </TabsTrigger>
            {canAccessModule(activeRole, 'projects') && (
              <TabsTrigger value="project" className="flex-1">
                New Project
              </TabsTrigger>
            )}
          </TabsList>

          <TabsContent value="task">
            <form onSubmit={taskForm.handleSubmit(submitTask)} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-[12px] font-medium text-foreground">Title</label>
                <Input
                  placeholder="e.g. Send revised mobile checkout prototype"
                  error={taskForm.formState.errors.title?.message}
                  {...taskForm.register('title')}
                />
              </div>

              <div>
                <label className="mb-1 block text-[12px] font-medium text-foreground">
                  Description
                </label>
                <Textarea
                  placeholder="Add context so the team knows what is needed..."
                  error={taskForm.formState.errors.description?.message}
                  {...taskForm.register('description')}
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[12px] font-medium text-foreground">
                    Client
                  </label>
                  <Select
                    value={taskForm.watch('clientId')}
                    onValueChange={(val) => taskForm.setValue('clientId', val)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {clients.map((c) => (
                        <SelectItem key={c.id} value={c.id}>
                          {c.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="mb-1 block text-[12px] font-medium text-foreground">
                    Waiting On
                  </label>
                  <Select
                    value={taskForm.watch('waitingOn')}
                    onValueChange={(val) => taskForm.setValue('waitingOn', val as 'us' | 'client')}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="us">Waiting on us (Internal)</SelectItem>
                      <SelectItem value="client">Waiting on client</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-[12px] font-medium text-foreground">
                    Module
                  </label>
                  <Select
                    value={taskForm.watch('module')}
                    onValueChange={(val) =>
                      taskForm.setValue(
                        'module',
                        val as 'projects' | 'clients' | 'finance' | 'hiring' | 'sales',
                      )
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {allowedTaskModules.map((mod) => (
                        <SelectItem key={mod} value={mod}>
                          {mod.charAt(0).toUpperCase() + mod.slice(1)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="mb-1 block text-[12px] font-medium text-foreground">
                    Priority
                  </label>
                  <Select
                    value={taskForm.watch('priority')}
                    onValueChange={(val) =>
                      taskForm.setValue('priority', val as 'Low' | 'Medium' | 'High' | 'Urgent')
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Low">Low</SelectItem>
                      <SelectItem value="Medium">Medium</SelectItem>
                      <SelectItem value="High">High</SelectItem>
                      <SelectItem value="Urgent">Urgent</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="mb-1 block text-[12px] font-medium text-foreground">
                    Due Date
                  </label>
                  <Input type="date" {...taskForm.register('dueDate')} />
                </div>
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary">
                  Create task
                </Button>
              </DialogFooter>
            </form>
          </TabsContent>

          <TabsContent value="project">
            <form onSubmit={projectForm.handleSubmit(submitProject)} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-[12px] font-medium text-foreground">
                  Project Name
                </label>
                <Input
                  placeholder="e.g. Self-Service Onboarding Portal"
                  error={projectForm.formState.errors.name?.message}
                  {...projectForm.register('name')}
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[12px] font-medium text-foreground">
                    Client
                  </label>
                  <Select
                    value={projectForm.watch('clientId')}
                    onValueChange={(val) => projectForm.setValue('clientId', val)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {clients.map((c) => (
                        <SelectItem key={c.id} value={c.id}>
                          {c.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="mb-1 block text-[12px] font-medium text-foreground">
                    Budget (USD)
                  </label>
                  <Input
                    type="number"
                    error={projectForm.formState.errors.budget?.message}
                    {...projectForm.register('budget', { valueAsNumber: true })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[12px] font-medium text-foreground">
                    Deadline
                  </label>
                  <Input type="date" {...projectForm.register('deadline')} />
                </div>
                <div>
                  <label className="mb-1 block text-[12px] font-medium text-foreground">
                    First Milestone
                  </label>
                  <Input
                    error={projectForm.formState.errors.nextMilestone?.message}
                    {...projectForm.register('nextMilestone')}
                  />
                </div>
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary">
                  Create project
                </Button>
              </DialogFooter>
            </form>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}
