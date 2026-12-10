<template>
  <div class="page-container">
    <div v-if="instance" class="page-main">
      <!-- 顶部：演练信息 + 控制 -->
      <el-card class="header-card">
        <div class="header-grid" />
        <div class="header-content">
          <div class="title-row">
            <h2 class="drill-name">{{ instance.name }}</h2>
            <DrillStatusBadge :status="instance.status" type="drill" class="status-badge" />
          </div>
          <div class="control-buttons">
            <el-button class="screen-entry-button screen-entry-primary" @click="viewScreen">
              <el-icon><DataBoard /></el-icon>
              大屏
            </el-button>
            <el-button class="screen-entry-button screen-entry-cyber" @click="viewScreen2">
              <el-icon><DataBoard /></el-icon>
              大屏2
            </el-button>
            <el-button class="screen-entry-button screen-entry-violet" @click="viewScreen3">
              <el-icon><DataBoard /></el-icon>
              大屏3
            </el-button>
            <el-button class="screen-entry-button screen-entry-aqua" @click="viewScreen4">
              <el-icon><DataBoard /></el-icon>
              大屏4
            </el-button>
            <ActionConfirm
              v-if="canStart"
              title="开始演练"
              message="确定要开始当前演练吗？"
              type="success"
              @confirm="handleStart"
            >
              <el-icon><VideoPlay /></el-icon>
              开始
            </ActionConfirm>
            <ActionConfirm
              v-if="canPause"
              title="暂停演练"
              message="确定要暂停当前演练吗？"
              type="warning"
              @confirm="handlePause"
            >
              <el-icon><VideoPause /></el-icon>
              暂停
            </ActionConfirm>
            <ActionConfirm
              v-if="canResume"
              title="继续演练"
              message="确定要继续执行演练吗？"
              type="primary"
              @confirm="handleResume"
            >
              <el-icon><VideoPlay /></el-icon>
              继续
            </ActionConfirm>
            <ActionConfirm
              v-if="canTerminate"
              title="终止演练"
              message="确定要终止当前演练吗？此操作不可恢复！"
              danger
              @confirm="handleTerminate"
            >
              <el-icon><VideoCamera /></el-icon>
              终止
            </ActionConfirm>
            <el-button v-if="isFinished" @click="router.back()">
              <el-icon><Back /></el-icon>
              返回
            </el-button>
          </div>
          <div class="metric-strip">
            <div class="metric-item">
              <span class="metric-label">当前步骤</span>
              <strong>{{ runningSteps.length }}</strong>
            </div>
            <div class="metric-item" :class="{ 'metric-item-issue': issueSteps.length > 0 }">
              <span class="metric-label">异常</span>
              <strong>{{ issueSteps.length }}</strong>
            </div>
            <div class="metric-item">
              <span class="metric-label">完成步骤</span>
              <strong>{{ completedSteps }}/{{ totalSteps }}</strong>
            </div>
          </div>
          <div class="progress-wrap">
            <div class="progress-head">
              <span class="progress-label">进度</span>
              <span class="progress-pct" :class="{ 'is-success': instance?.status === 'completed' }">{{ progressPercentage }}%</span>
            </div>
            <el-progress
              :percentage="progressPercentage"
              :stroke-width="8"
              :show-text="false"
              :status="instance.status === 'completed' ? 'success' : undefined"
            />
          </div>
          <div class="broadcast-bar">
            <span class="broadcast-label">
              <i class="broadcast-led" :class="{ 'is-on': broadcastEnabled }" aria-hidden="true"></i>
              大屏广播
            </span>
            <el-input
              v-model="broadcastContent"
              class="broadcast-input"
              maxlength="120"
              placeholder="输入滚动播报内容，发布后大屏实时显示"
              :disabled="broadcastSaving"
              @keyup.enter="handleBroadcastPublish"
            >
              <template #suffix>
                <span class="broadcast-count">{{ broadcastContent.length }}/120</span>
              </template>
            </el-input>
            <span class="broadcast-switch">
              <span class="broadcast-switch-text">{{ broadcastEnabled ? '展示中' : '已关闭' }}</span>
              <el-switch v-model="broadcastEnabled" :disabled="broadcastSaving" @change="handleBroadcastToggle" />
            </span>
            <el-button
              class="broadcast-publish"
              type="primary"
              plain
              size="small"
              :loading="broadcastSaving"
              :disabled="!broadcastContent.trim()"
              @click="handleBroadcastPublish"
            >
              发布
            </el-button>
          </div>
        </div>
      </el-card>

      <!-- 异常步骤 -->
      <el-card v-if="issueSteps.length > 0" class="issue-card" shadow="never">
        <template #header>
          <div class="issue-header">
            <el-icon class="issue-icon"><Warning /></el-icon>
            <span class="issue-title">异常 ({{ issueSteps.length }})</span>
          </div>
        </template>
        <div class="issue-list">
        <el-alert
          v-for="step in issueSteps"
          :key="step.id"
          :title="step.name"
          :description="getIssueDescription(step)"
          type="error"
          :closable="false"
          show-icon
          class="issue-item"
        >
          <template #default>
            <div class="issue-actions">
              <ActionConfirm
                :title="`重新派发：${step.name}`"
                message="将步骤状态重置为运行中，是否继续？"
                type="warning"
                @confirm="handleResumeTask(step)"
                :disabled="instance?.status === 'paused'"
              >
                <el-icon><RefreshRight /></el-icon>
                重新派发
              </ActionConfirm>
              <ActionConfirm
                :title="`跳过步骤：${step.name}`"
                message="跳过此步骤后，该步骤将标记为已跳过，是否继续？"
                type="warning"
                @confirm="handleSkipStep(step)"
                :disabled="instance?.status === 'paused'"
              >
                <el-icon><DArrowRight /></el-icon>
                跳过
              </ActionConfirm>
              <ActionConfirm
                :title="`强制完成：${step.name}`"
                message="强制将此步骤标记为完成，是否继续？"
                @confirm="handleForceComplete(step)"
                :disabled="instance?.status === 'paused'"
              >
                <el-icon><CircleCheck /></el-icon>
                强制完成
              </ActionConfirm>
            </div>
          </template>
        </el-alert>
        </div>
      </el-card>

      <!-- 当前步骤 (running) -->
      <el-card v-if="runningSteps.length > 0" class="running-card">
        <template #header>
          <div class="running-header">
            <el-icon class="running-icon"><VideoCamera /></el-icon>
            <span class="running-title">当前步骤 ({{ runningSteps.length }})</span>
          </div>
        </template>
        <div class="running-grid">
          <el-card
            v-for="step in runningSteps"
            :key="step.id"
            class="step-card"
            shadow="hover"
          >
            <div class="step-card-accent" />
            <div class="step-info">
              <div class="step-name">
                <span class="step-seq">#{{ step.seq }}</span>
                {{ step.name }}
              </div>
              <div class="step-meta">
                <div class="step-meta-item">
                  <span>执行角色</span>
                  <el-tag size="small" :type="step.default_assignee_role === 'director' ? 'warning' : 'primary'">
                    {{ step.default_assignee_role === 'director' ? '指挥组' : '执行组' }}
                  </el-tag>
                </div>
                <div v-if="getStepOperator(step)" class="step-meta-item">
                  <span>操作人</span>
                  <strong>{{ getStepOperator(step) }}</strong>
                </div>
              </div>
            </div>
            <div class="step-actions">
              <el-button
                v-if="!isParentStep(step)"
                type="success"
                :disabled="instance?.status === 'paused'"
                @click="handleDirectorComplete(step)"
              >
                <el-icon><CircleCheckFilled /></el-icon>
                完成
              </el-button>
              <ActionConfirm
                v-if="!isParentStep(step)"
                :title="`跳过步骤：${step.name}`"
                message="跳过此步骤后，该步骤将标记为已跳过，是否继续？"
                type="warning"
                @confirm="handleSkipStep(step)"
                :disabled="instance?.status === 'paused'"
              >
                <el-icon><DArrowRight /></el-icon>
                跳过
              </ActionConfirm>
              <ActionConfirm
                v-if="!isParentStep(step)"
                :title="`强制完成：${step.name}`"
                message="强制将此步骤标记为完成，是否继续？"
                @confirm="handleForceComplete(step)"
                :disabled="instance?.status === 'paused'"
              >
                <el-icon><CircleCheck /></el-icon>
                强制完成
              </ActionConfirm>
              <span v-if="isParentStep(step)" class="parent-hint">
                父任务 · 子任务全部完成后自动完成
              </span>
            </div>
          </el-card>
        </div>
      </el-card>

      <!-- 步骤列表 (树状展示) -->
      <el-card class="steps-card">
        <template #header>
          <div class="steps-card-header">
            <div class="steps-card-title-area">
              <span class="card-title">步骤列表</span>
              <div class="depth-legend">
                <span class="legend-item legend-phase">阶段</span>
                <span class="legend-item legend-link">环节</span>
                <span class="legend-item legend-task">任务</span>
                <span class="legend-item legend-step">步骤</span>
              </div>
            </div>
            <div class="steps-card-actions">
              <el-button size="small" type="primary" plain :icon="Aim" class="track-btn" @click="focusFirstPendingStep">
                一键跟踪
              </el-button>
              <el-button size="small" @click="expandAllSteps">全部展开</el-button>
              <el-button size="small" @click="collapseAllSteps">全部折叠</el-button>
            </div>
          </div>
        </template>
        <el-table
          ref="stepsTableRef"
          :data="visibleStepRows"
          row-key="id"
          :row-class-name="stepRowClassName"
          style="width: 100%"
          size="small"
        >
          <el-table-column prop="name" label="步骤名" min-width="260" show-overflow-tooltip class-name="name-col">
            <template #default="{ row }">
              <div
                class="step-name-cell"
                v-memo="[row.id, row.name, row.status, getStepDepth(row), getSiblingIndex(row)]"
              >
                <el-button
                  v-if="hasExpandableChildren(row)"
                  class="step-expand-toggle"
                  link
                  size="small"
                  @click.stop="toggleStepExpanded(row)"
                >
                  <el-icon>
                    <ArrowDown v-if="isStepExpanded(row)" />
                    <ArrowRight v-else />
                  </el-icon>
                </el-button>
                <span v-else class="step-expand-spacer" />
                <span
                  class="depth-badge"
                  :class="`depth-badge-${getStepDepth(row)}`"
                >
                  <span class="depth-label">{{ getDepthLabel(getStepDepth(row)) }}</span>
                  <span class="depth-num">{{ getSiblingIndex(row) }}</span>
                </span>
                <span :class="['step-name-text', `name-depth-${getStepDepth(row)}`]">{{ row.name }}</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="step_type" label="类型" width="70" align="center">
            <template #default="{ row }">
              <el-tag v-if="row.step_type" :type="getStepTypeTag(row.step_type)" size="small">{{ getStepTypeLabel(row.step_type) }}</el-tag>
              <template v-else>-</template>
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="140" align="center">
            <template #default="{ row }">
              <span v-memo="[row.id, row.status, getStepStatusText(row).text, isParentStep(row)]">
                <template v-if="isParentStep(row)">
                  <span class="parent-status-text">{{ getStepStatusText(row).text }}</span>
                </template>
                <template v-else>
                  <DrillStatusBadge :status="row.status" type="step" />
                </template>
              </span>
            </template>
          </el-table-column>
          <el-table-column prop="default_assignee_role" label="角色" width="75" align="center">
            <template #default="{ row }">
              <template v-if="isParentStep(row)">-</template>
              <template v-else>
                <el-tag :type="row.default_assignee_role === 'director' ? 'warning' : 'primary'" size="small">
                  {{ row.default_assignee_role === 'director' ? '指挥组' : '执行组' }}
                </el-tag>
              </template>
            </template>
          </el-table-column>
          <el-table-column prop="attributes" label="操作人" width="90" align="center" show-overflow-tooltip>
            <template #default="{ row }">
              {{ isParentStep(row) ? '-' : (row.attributes?.operator || '-') }}
            </template>
          </el-table-column>
          <el-table-column prop="attributes" label="复核人" width="90" align="center" show-overflow-tooltip>
            <template #default="{ row }">
              {{ isParentStep(row) ? '-' : (row.attributes?.reviewer || '-') }}
            </template>
          </el-table-column>
          <el-table-column label="实际耗时" width="85" align="center">
            <template #default="{ row }">
              {{ isParentStep(row as StepInstance) ? '-' : calculateDuration(row as StepInstance) }}
            </template>
          </el-table-column>
          <el-table-column label="操作" width="220" align="center" fixed="right">
            <template #default="{ row }">
              <div
                v-if="!(row as any)._isGroup"
                v-memo="[(row as StepInstance).id, (row as StepInstance).status, instance?.status, isParentStep(row as StepInstance), getStartDisabledReason(row as StepInstance)]"
              >
                <el-button type="primary" link size="small" @click="showStepDetail(row as StepInstance)">详情</el-button>
                <template v-if="!isParentStep(row as StepInstance)">
                  <el-tooltip
                    v-if="(row as StepInstance).status === 'pending'"
                    :content="getStartDisabledReason(row as StepInstance)"
                    :disabled="canStartStep(row as StepInstance)"
                    placement="top"
                  >
                    <span>
                      <el-button
                        type="primary"
                        link
                        size="small"
                        :disabled="!canStartStep(row as StepInstance)"
                        @click="handleStartStep(row as StepInstance)"
                      >开始</el-button>
                    </span>
                  </el-tooltip>
                  <el-button
                    v-if="(row as StepInstance).status === 'running'"
                    type="success"
                    link
                    size="small"
                    @click="handleDirectorComplete(row as StepInstance)"
                  >完成</el-button>
                  <el-button
                    v-if="(row as StepInstance).status === 'issue'"
                    type="success"
                    link
                    size="small"
                    @click="confirmStepAction('步骤异常，确认强制完成？', () => handleForceComplete(row as StepInstance))"
                  >
                    完成
                  </el-button>
                  <el-button
                    v-if="['pending', 'running'].includes((row as StepInstance).status)"
                    type="warning"
                    link
                    size="small"
                    @click="confirmStepAction('确认跳过此步骤？', () => handleSkipStep(row as StepInstance))"
                  >
                    跳过
                  </el-button>
                  <el-button
                    v-if="['pending', 'running'].includes((row as StepInstance).status)"
                    type="danger"
                    link
                    size="small"
                    @click="confirmStepAction('确认强制完成此步骤？', () => handleForceComplete(row as StepInstance))"
                  >
                    强制完成
                  </el-button>
                  <el-button
                    v-if="['completed', 'skipped'].includes((row as StepInstance).status)"
                    type="primary"
                    link
                    size="small"
                    @click="confirmStepAction('确认重新派发此步骤？', () => handleResumeTask(row as StepInstance))"
                  >
                    重新派发
                  </el-button>
                </template>
                <span v-else class="parent-hint">
                  子任务全部完成后自动完成
                </span>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </el-card>

      <!-- 步骤详情弹窗 -->
      <el-dialog v-model="detailVisible" :title="`步骤详情：${selectedStep?.name || ''}`" width="720px" destroy-on-close>
        <template v-if="selectedStep">
          <div class="detail-toolbar">
            <el-button v-if="!detailEditing" type="primary" link @click="enterEditMode">
              <el-icon><Edit /></el-icon>编辑
            </el-button>
            <template v-else>
              <el-button @click="cancelEditMode">取消</el-button>
              <el-button type="primary" :loading="detailSaving" @click="saveStepInfo">保存</el-button>
            </template>
          </div>
          <el-form v-if="!detailEditing" :column="2" border size="small" label-position="left" label-width="100px">
            <el-row :gutter="0">
              <el-col :span="12">
                <el-form-item label="序号">{{ selectedStep.seq }}</el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="状态">
                  <DrillStatusBadge :status="selectedStep.status" type="step" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="步骤类型">
                  <el-tag :type="getStepTypeTag(selectedStep.step_type)" size="small">{{ getStepTypeLabel(selectedStep.step_type) }}</el-tag>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="执行角色">
                  <el-tag :type="selectedStep.default_assignee_role === 'director' ? 'warning' : 'primary'" size="small">
                    {{ selectedStep.default_assignee_role === 'director' ? '指挥组' : '执行组' }}
                  </el-tag>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="阶段">{{ selectedStep.phase || '未分类' }}</el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="阶段内步骤">{{ selectedStep.phase_step || '-' }}</el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="执行团队">{{ selectedStep.executor_team || '-' }}</el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="操作人">{{ selectedStep.attributes?.operator || '-' }}</el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="复核人">{{ selectedStep.attributes?.reviewer || '-' }}</el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item label="分配人员">{{ selectedStep.assignee_names || '-' }}</el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item label="操作说明">{{ selectedStep.attributes?.operation_guide || '-' }}</el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item label="验证方式">{{ selectedStep.attributes?.verification_method || '-' }}</el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item label="兜底措施">{{ selectedStep.attributes?.fallback_measures || '-' }}</el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="实际耗时">{{ calculateDuration(selectedStep) }}</el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="开始时间">{{ selectedStep.start_time ? formatTime(selectedStep.start_time) : '-' }}</el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="结束时间">{{ selectedStep.end_time ? formatTime(selectedStep.end_time) : '-' }}</el-form-item>
              </el-col>
            </el-row>
          </el-form>
          <el-form v-else ref="editFormRef" :model="editForm" label-position="left" label-width="100px" size="default">
            <el-form-item label="操作人">
              <el-autocomplete
                :model-value="editForm.attributes.operator"
                @update:model-value="(v: string | number) => (editForm.attributes.operator = String(v ?? ''))"
                :fetch-suggestions="userQuerySearch"
                placeholder="输入或选择操作人"
                clearable
                style="width: 100%"
                @focus="ensureUserOptions"
              />
            </el-form-item>
            <el-form-item label="复核人">
              <el-autocomplete
                :model-value="editForm.attributes.reviewer"
                @update:model-value="(v: string | number) => (editForm.attributes.reviewer = String(v ?? ''))"
                :fetch-suggestions="userQuerySearch"
                placeholder="输入或选择复核人"
                clearable
                style="width: 100%"
                @focus="ensureUserOptions"
              />
            </el-form-item>
            <el-form-item label="操作说明">
              <el-input v-model="editForm.attributes.operation_guide" type="textarea" :rows="3" placeholder="操作说明" />
            </el-form-item>
            <el-form-item label="验证方式">
              <el-input v-model="editForm.attributes.verification_method" type="textarea" :rows="2" placeholder="验证方式" />
            </el-form-item>
            <el-form-item label="兜底措施">
              <el-input v-model="editForm.attributes.fallback_measures" type="textarea" :rows="2" placeholder="兜底措施" />
            </el-form-item>
            <el-form-item label="备注">
              <el-input v-model="editForm.remark" type="textarea" :rows="2" placeholder="本次编辑备注" />
            </el-form-item>
          </el-form>
        </template>
      </el-dialog>

      <!-- 操作日志 -->
      <el-card class="logs-card">
        <template #header>
          <span class="card-title">操作日志</span>
        </template>
        <el-timeline>
          <el-timeline-item
            v-for="log in drillLogs"
            :key="log.id"
            :timestamp="formatTime(log.created_at)"
            placement="top"
          >
            <el-card>
              <div class="log-content">
                <el-tag :type="getLogTypeTag(log.action)" size="small">
                  {{ getLogActionLabel(log.action) }}
                </el-tag>
                <span v-if="log.step_name" class="log-step">步骤：{{ log.step_name }}</span>
                <span v-if="log.operator" class="log-operator">操作人：{{ log.operator }}</span>
              </div>
              <p v-if="log.remark" class="log-remark">{{ log.remark }}</p>
            </el-card>
          </el-timeline-item>
        </el-timeline>
        <div v-if="drillLogs.length === 0" class="empty-tip">
          暂无操作日志
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, shallowRef, reactive, computed, watch, nextTick, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Edit } from '@element-plus/icons-vue'
import { VideoPause, VideoPlay, VideoCamera, Back, Warning, DArrowRight, CircleCheck, RefreshRight, CircleCheckFilled, ArrowDown, ArrowRight, DataBoard, Aim } from '@element-plus/icons-vue'
import type { DrillInstance, StepInstance, StepStatus } from '@/types'
import DrillStatusBadge from '@/components/common/DrillStatusBadge.vue'
import ActionConfirm from '@/components/common/ActionConfirm.vue'
import { drillApi } from '@/api/modules/drill'
import { userApi } from '@/api/modules/user'
import { useAuthStore } from '@/stores/auth'
import { getMonitorRefreshPlan } from './monitorRefreshPolicy'
import { buildStepTreeMetaMap, createMonitorStepTreeBuilder, flattenVisibleStepTree, getDefaultExpandedStepKeys, patchMonitorStepList } from './monitorStepTree'

const stepsTableRef = ref()
const selectedStep = ref<StepInstance | null>(null)
const detailVisible = ref(false)
const detailEditing = ref(false)
const detailSaving = ref(false)
const editFormRef = ref()

const editForm = reactive({
  executor_team: '',
  assignee_names: '',
  remark: '',
  attributes: {
    operation_guide: '',
    verification_method: '',
    fallback_measures: '',
    responsible_department: '',
    cooperating_department: '',
    operator: '',
    reviewer: '',
  },
})

// 用户列表(用于操作人/复核人模糊匹配)
const userOptions = ref<{ value: string; label: string }[]>([])
let userOptionsLoaded = false

async function ensureUserOptions() {
  if (userOptionsLoaded) return
  try {
    const res = await userApi.getList({ page: 1, page_size: 200 })
    const items = (res as any)?.items || (res as any)?.data?.items || []
    userOptions.value = items.map((u: any) => {
      const name = u.real_name || u.RealName || u.username || u.Username || ''
      return { value: name, label: name }
    }).filter((o: any) => o.value)
    userOptionsLoaded = true
  } catch (e) {
    // 静默失败,降级为普通输入框
    userOptions.value = []
  }
}

function userQuerySearch(queryString: string, cb: any) {
  if (!queryString) {
    cb(userOptions.value)
    return
  }
  const q = queryString.toLowerCase()
  const results = userOptions.value.filter(u => u.value.toLowerCase().includes(q))
  cb(results)
}

const route = useRoute()
const router = useRouter()

const instance = ref<DrillInstance | null>(null)
const steps = shallowRef<StepInstance[]>([])
const logs = shallowRef<any[]>([])

// WebSocket
let ws: WebSocket | null = null
let refreshTimer: number | null = null

const drillId = computed(() => {
  const id = route.params.id
  const parsed = typeof id === 'string' ? parseInt(id, 10) : 0
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0
})

const isValidDrill = computed(() => drillId.value > 0)

function viewScreen() {
  if (!isValidDrill.value) return
  window.open(`/screen/${drillId.value}`, '_blank')
}

function viewScreen2() {
  if (!isValidDrill.value) return
  window.open(`/director/screen/${drillId.value}`, '_blank')
}

function viewScreen3() {
  if (!isValidDrill.value) return
  window.open(`/screen3/${drillId.value}`, '_blank')
}

function viewScreen4() {
  if (!isValidDrill.value) return
  window.open(`/director/screen4/${drillId.value}`, '_blank')
}

const sortedSteps = computed(() => {
  return [...steps.value].sort((a, b) => a.seq - b.seq)
})

const drillSteps = computed(() => sortedSteps.value)
const monitorStepTreeBuilder = createMonitorStepTreeBuilder()

const stepById = computed(() => {
  const map = new Map<number, StepInstance>()
  for (const step of sortedSteps.value) {
    map.set(step.id, step)
  }
  return map
})

const childrenByParentId = computed(() => {
  const map = new Map<number, StepInstance[]>()
  for (const step of sortedSteps.value) {
    if (!step.parent_step_id) continue
    const children = map.get(step.parent_step_id) || []
    children.push(step)
    map.set(step.parent_step_id, children)
  }
  return map
})

const parentIdSet = computed(() => new Set(childrenByParentId.value.keys()))

const drillStepTree = computed(() => {
  return monitorStepTreeBuilder.build(sortedSteps.value)
})

const defaultExpandedStepKeys = computed(() => getDefaultExpandedStepKeys(sortedSteps.value))
const expandedStepKeys = ref<string[]>([])
let usesDefaultExpandedKeys = true

watch(defaultExpandedStepKeys, keys => {
  if (usesDefaultExpandedKeys) {
    expandedStepKeys.value = keys.map(String)
  }
}, { immediate: true })

const visibleStepRows = computed(() => flattenVisibleStepTree(drillStepTree.value, expandedStepKeys.value))
const expandedStepKeySet = computed(() => new Set(expandedStepKeys.value))

// 全部展开/折叠
function expandAllSteps() {
  usesDefaultExpandedKeys = false
  expandedStepKeys.value = collectExpandableStepKeys(drillStepTree.value)
}

function collapseAllSteps() {
  usesDefaultExpandedKeys = false
  expandedStepKeys.value = []
}

// ===== 一键跟踪：定位第一个待完成任务 =====
// 展开目标的所有祖先（含虚拟分组）、平滑滚动到目标行并脉冲高亮，
// 免去用户手动展开/下滑翻找第一个待完成任务
const trackedStepId = ref<number | null>(null)
let trackedTimer: number | null = null

function focusFirstPendingStep() {
  // 按步骤列表从上到下的展示顺序（树序，与展开状态无关）收集叶子步骤
  const leafInDisplayOrder: StepInstance[] = []
  const walk = (items: any[]) => {
    for (const item of items) {
      if (!item._isGroup && !isParentStep(item)) leafInDisplayOrder.push(item as StepInstance)
      if (item.children?.length) walk(item.children)
    }
  }
  walk(drillStepTree.value)

  // 目标：第一个"按钮可点击"的任务——执行中/异常（完成按钮可点），
  // 或待执行且满足开始条件（开始按钮可点）；被前序依赖挡住的 pending 不算
  const operable = (s: StepInstance) =>
    s.status === 'running' || s.status === 'issue' || (s.status === 'pending' && canStartStep(s))
  const target = leafInDisplayOrder.find(operable)
    // 兜底：暂无任何可操作任务时定位第一个未完成，便于了解进度
    || leafInDisplayOrder.find(s => !PROGRESS_TERMINAL_STATUSES.has(s.status))
  if (!target) {
    ElMessage.success('所有任务均已完成')
    return
  }

  // 沿树搜索目标，把路径上的祖先（真实父步骤 + 虚拟分组）全部展开
  usesDefaultExpandedKeys = false
  const keys = new Set(expandedStepKeys.value.map(String))
  const expandPathTo = (items: any[], chain: string[]): boolean => {
    for (const item of items) {
      if (item.id === target.id) {
        chain.forEach(k => keys.add(k))
        return true
      }
      if (item.children?.length && expandPathTo(item.children, [...chain, String(item.id)])) return true
    }
    return false
  }
  expandPathTo(drillStepTree.value, [])
  expandedStepKeys.value = [...keys]

  nextTick(() => {
    const tableEl = stepsTableRef.value?.$el as HTMLElement | undefined
    const idx = visibleStepRows.value.findIndex(r => r.id === target.id)
    if (!tableEl || idx === -1) return
    const rows = tableEl.querySelectorAll('.el-table__body .el-table__row')
    const tr = rows[idx] as HTMLElement | undefined
    tr?.scrollIntoView({ behavior: 'smooth', block: 'center' })

    // 目标行脉冲高亮，数个呼吸周期后自动熄灭
    trackedStepId.value = target.id
    if (trackedTimer) clearTimeout(trackedTimer)
    trackedTimer = window.setTimeout(() => { trackedStepId.value = null }, 3200)
  })
}

function collectExpandableStepKeys(data: any[]): string[] {
  const keys: string[] = []
  const visit = (items: any[]) => {
    items.forEach(item => {
      if (item.children?.length) {
        keys.push(String(item.id))
        visit(item.children)
      }
    })
  }
  visit(data)
  return keys
}

function hasExpandableChildren(row: any): boolean {
  return Boolean(stepTreeMetaMap.value.get(row.id)?.isParent)
}

function isStepExpanded(row: any): boolean {
  return expandedStepKeySet.value.has(String(row.id))
}

function toggleStepExpanded(row: any) {
  usesDefaultExpandedKeys = false
  const key = String(row.id)
  if (expandedStepKeySet.value.has(key)) {
    expandedStepKeys.value = expandedStepKeys.value.filter(item => item !== key)
  } else {
    expandedStepKeys.value = [...expandedStepKeys.value, key]
  }
}

// 父步骤/分组状态聚合显示
function getStepStatusText(row: any): { text: string; isParent: boolean } {
  return stepTreeMetaMap.value.get(row.id)?.statusText || { text: row.status, isParent: false }
}

// 检查是否为父步骤（虚拟分组节点 或 有子步骤的真实步骤）
function isParentStep(step: any): boolean {
  if (step._isGroup) return true
  return stepTreeMetaMap.value.get(step.id)?.isParent || parentIdSet.value.has(step.id)
}

// 终态集合：已完成/已跳过/异常
const TERMINAL_STATUSES: StepStatus[] = ['completed', 'skipped', 'issue']
const DEPENDENCY_SATISFIED_STATUSES: StepStatus[] = ['completed', 'issue']
const terminalStatusSet = new Set<StepStatus>(TERMINAL_STATUSES)
const dependencySatisfiedStatusSet = new Set<StepStatus>(DEPENDENCY_SATISFIED_STATUSES)

const stepTreeMetaMap = computed(() => {
  return buildStepTreeMetaMap(drillStepTree.value)
})

// 判断步骤是否可以手动开始
function canStartStep(step: any): boolean {
  return !getStartDisabledReason(step)
}

const stepStartDisabledReasonMap = computed(() => {
  const map = new Map<number, string>()
  for (const step of sortedSteps.value) {
    map.set(step.id, resolveStartDisabledReason(step))
  }
  return map
})

// 获取步骤不能开始的原因，返回空字符串表示可以开始
function getStartDisabledReason(step: any): string {
  if (typeof step.id === 'number') {
    return stepStartDisabledReasonMap.value.get(step.id) ?? resolveStartDisabledReason(step)
  }
  return resolveStartDisabledReason(step)
}

function resolveStartDisabledReason(step: any): string {
  if (instance.value?.status !== 'running') return '演练未处于执行中状态'
  if (step.status !== 'pending') return '步骤不在待执行状态'
  if (isParentStep(step)) return '父步骤不可手动开始'

  const ownDependencyReason = getStepDependencyDisabledReason(step)
  if (ownDependencyReason) return ownDependencyReason

  // 检查父步骤链是否可被激活：pending 祖先允许由后端自动启动，但祖先自身的依赖必须已满足
  let ancestor = step
  while (ancestor.parent_step_id) {
    const parent = stepById.value.get(ancestor.parent_step_id)
    if (!parent) break
    if (parent.status === 'pending') {
      const parentDependencyReason = getStepDependencyDisabledReason(parent)
      if (parentDependencyReason) {
        return `父步骤未满足开始条件：${parent.name}（${parentDependencyReason}）`
      }
    } else if (parent.status !== 'running' && parent.status !== 'completed') {
      return `父步骤未启动：${parent.name}`
    }
    ancestor = parent
  }

  return ''
}

function getStepDependencyDisabledReason(step: any): string {
  // 检查 pre_step_ids 中的前序步骤是否全部完成
  const preStepIds = step.pre_step_ids || []
  if (preStepIds.length > 0) {
    const pendingPreSteps: string[] = []
    preStepIds.forEach((preId: number) => {
      const preStep = stepById.value.get(preId)
      if (!preStep) {
        // 前序步骤未找到，视为未完成
        pendingPreSteps.push(`步骤#${preId}`)
      } else if (!dependencySatisfiedStatusSet.has(preStep.status)) {
        pendingPreSteps.push(preStep.name)
      }
    })
    if (pendingPreSteps.length > 0) {
      return `前序步骤未完成：${pendingPreSteps.join('、')}`
    }
  }

  // 串行步骤兜底检查：如果 pre_step_ids 为空但同级存在更早的未完成串行步骤，也应禁用
  if (preStepIds.length === 0 && step.parent_step_id) {
    const parent = stepById.value.get(step.parent_step_id)
    if (parent?.step_type === 'parallel') {
      return ''
    }
    const siblings = childrenByParentId.value.get(step.parent_step_id) || []
    const earlierPendingSibling = siblings.find(s =>
      s.id !== step.id && s.seq < step.seq && s.step_type === 'serial' && !dependencySatisfiedStatusSet.has(s.status)
    )
    if (earlierPendingSibling) {
      return `前序步骤未完成：${earlierPendingSibling.name}`
    }
  }

  return ''
}

// 计算步骤在树中的深度（0=根/阶段, 1=环节, 2=任务, 3=步骤）
function getStepDepth(step: any): number {
  const meta = stepTreeMetaMap.value.get(step.id)
  if (meta) return meta.depth
  let depth = 0
  let current = step
  while (current.parent_step_id) {
    depth++
    const parent = stepById.value.get(current.parent_step_id)
    if (!parent) break
    current = parent
  }
  return depth
}

function getSiblingIndex(step: any): number {
  return stepTreeMetaMap.value.get(step.id)?.siblingIndex || 0
}

// 深度→层级标签
function getDepthLabel(depth: number): string {
  const labels = ['阶段', '环节', '任务', '步骤']
  return labels[Math.min(depth, labels.length - 1)] || '步骤'
}

// 深度→标签颜色类型
function getDepthTagType(depth: number): 'primary' | 'success' | 'warning' | 'info' | 'danger' {
  const types: Record<number, 'primary' | 'success' | 'warning' | 'info' | 'danger'> = {
    0: 'primary', 1: 'success', 2: 'warning', 3: 'info',
  }
  return types[Math.min(depth, 3)] || 'info'
}

// el-table 行类名：按深度添加样式；一键跟踪的目标行附加 row-tracked
function stepRowClassName({ row }: { row: any }): string {
  const depth = getStepDepth(row)
  const tracked = row.id === trackedStepId.value ? ' row-tracked' : ''
  return `step-depth-${Math.min(depth, 3)}${tracked}`
}

// 完成率口径：仅统计叶子步骤，终态含 completed/skipped/timeout/issue。
// 与 ScreenView.vue 的 leafSteps + progressPercent 完全一致，保证同演练同值。
const PROGRESS_TERMINAL_STATUSES = new Set<StepStatus>(['completed', 'skipped', 'timeout', 'issue'])
const leafStepsForProgress = computed(() => {
  const all = sortedSteps.value
  if (all.length === 0) return []
  const leaves = all.filter(s => !parentIdSet.value.has(s.id))
  return leaves.length > 0 ? leaves : all
})

const completedSteps = computed(() => {
  return leafStepsForProgress.value.filter(s => PROGRESS_TERMINAL_STATUSES.has(s.status)).length
})

const totalSteps = computed(() => {
  return leafStepsForProgress.value.length || 1
})

const progressPercentage = computed(() => {
  return Math.round((completedSteps.value / totalSteps.value) * 100)
})

// ===== 大屏广播：控制台实时开关与编辑播报内容 =====
const broadcastContent = ref('')
const broadcastEnabled = ref(false)
const broadcastSaving = ref(false)

// 仅在服务端状态变化时回填输入框，避免步骤事件触发的详情刷新打断正在编辑的内容
let broadcastSynced = ''
watch(instance, (value) => {
  const enabled = Boolean(value?.broadcast_enabled)
  const content = value?.broadcast_content ?? ''
  const signature = `${enabled}|${content}`
  if (signature === broadcastSynced) return
  broadcastSynced = signature
  broadcastContent.value = content
  broadcastEnabled.value = enabled
}, { immediate: true })

async function applyBroadcast(enabled: boolean, content: string) {
  if (!instance.value || broadcastSaving.value) return
  broadcastSaving.value = true
  try {
    await drillApi.updateBroadcast(instance.value.id, { enabled, content })
    instance.value = {
      ...instance.value,
      broadcast_enabled: enabled,
      broadcast_content: content,
    }
    broadcastSynced = `${enabled}|${content}`
    ElMessage.success(enabled ? '广播已发布，大屏实时展示中' : '大屏广播已关闭')
  } catch {
    // 请求层已提示错误，这里回退为服务端当前状态
    broadcastContent.value = instance.value.broadcast_content ?? ''
    broadcastEnabled.value = Boolean(instance.value.broadcast_enabled)
    broadcastSynced = `${broadcastEnabled.value}|${broadcastContent.value}`
  } finally {
    broadcastSaving.value = false
  }
}

function handleBroadcastToggle(value: string | number | boolean) {
  const enabled = Boolean(value)
  const content = broadcastContent.value.trim()
  if (enabled && !content) {
    ElMessage.warning('请先输入广播内容')
    broadcastEnabled.value = false
    return
  }
  applyBroadcast(enabled, content)
}

function handleBroadcastPublish() {
  const content = broadcastContent.value.trim()
  if (!content) return
  applyBroadcast(broadcastEnabled.value, content)
}

const runningSteps = computed(() => {
  // 只显示叶子节点(非父步骤)的运行中步骤
  return sortedSteps.value.filter(s => s.status === 'running' && !parentIdSet.value.has(s.id))
})

const issueSteps = computed(() => {
  return sortedSteps.value.filter(s => s.status === 'issue')
})

const canPause = computed(() => instance.value?.status === 'running')
const canResume = computed(() => instance.value?.status === 'paused')
const canStart = computed(() => instance.value?.status === 'pending')
const canTerminate = computed(() => {
  const status = instance.value?.status
  return status === 'pending' || status === 'running' || status === 'paused'
})
const isFinished = computed(() => {
  const status = instance.value?.status
  return status === 'completed' || status === 'terminated'
})

const drillLogs = computed(() => {
  return logs.value
    .filter(log => !['timeout', 'step_timeout'].includes(log.action))
    .map(log => ({
      ...log,
      step_name: null,
      operator: log.operator_name,
      remark: typeof log.content === 'string' ? log.content.replace(/超时/g, '结束') : log.content,
    }))
})

function parseStepAttributes(attributes: StepInstance['attributes'] | string | null | undefined) {
  if (!attributes) return {}
  if (typeof attributes !== 'string') return attributes
  try {
    return JSON.parse(attributes)
  } catch {
    return {}
  }
}

function parsePreStepIds(preStepIds: number[] | string | null | undefined): number[] {
  if (!preStepIds) return []
  if (Array.isArray(preStepIds)) return preStepIds
  if (typeof preStepIds === 'string') {
    try {
      const parsed = JSON.parse(preStepIds)
      return Array.isArray(parsed) ? parsed : []
    } catch {
      return []
    }
  }
  return []
}

function normalizeStepForMonitor(step: StepInstance): StepInstance {
  if (step.status !== 'timeout') return step
  return {
    ...step,
    status: 'running',
    timeout_at: null,
  }
}

function getStepOperationId(step: StepInstance): number {
  return step.id
}

function calculateDuration(step: StepInstance): string {
  if (!step.start_time || !step.end_time) {
    return '-'
  }
  const start = new Date(step.start_time).getTime()
  const end = new Date(step.end_time).getTime()
  const diff = Math.floor((end - start) / 1000)
  if (diff < 60) {
    return `${diff}s`
  }
  const mins = Math.floor(diff / 60)
  const secs = diff % 60
  return `${mins}m ${secs}s`
}

function formatTime(dateStr: string): string {
  const date = new Date(dateStr)
  return date.toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}

function getLogTypeTag(action: string): 'primary' | 'success' | 'warning' | 'danger' | 'info' {
  const map: Record<string, any> = {
    start: 'primary',
    pause: 'warning',
    resume: 'primary',
    terminate: 'danger',
    step_start: 'primary',
    step_complete: 'success',
    step_issue: 'danger',
    step_skip: 'info',
    force_complete: 'warning',
    resume_task: 'primary',
    skip: 'info',
  }
  return map[action] || 'info'
}

function getLogActionLabel(action: string): string {
  const map: Record<string, string> = {
    start: '演练启动',
    pause: '演练暂停',
    resume: '演练继续',
    complete: '演练完成',
    terminate: '演练终止',
    step_start: '步骤开始',
    step_complete: '步骤完成',
    step_issue: '步骤异常',
    step_skip: '步骤跳过',
    force_complete: '强制完成',
    resume_task: '重新派发',
    skip: '手动跳过',
    director_complete: '指挥组完成任务',
    step_complete_director: '指挥组完成任务',
  }
  return map[action] || action
}

function getStepTypeLabel(stepType: string): string {
  const map: Record<string, string> = {
    serial: '串行',
    parallel: '并行',
    any_of: '任选',
    condition: '条件',
  }
  return map[stepType] || stepType
}

function getStepTypeTag(stepType: string): 'primary' | 'success' | 'warning' | 'info' {
  const map: Record<string, any> = {
    serial: 'primary',
    parallel: 'success',
    any_of: 'warning',
    condition: 'info',
  }
  return map[stepType] || 'info'
}

function getIssueDescription(step: StepInstance): string {
  if (step.status === 'issue') {
    return '步骤执行异常，需要处理'
  }
  return ''
}

function getStepOperator(step: any): string {
  if (!step) return ''
  let attrs = step.attributes
  if (typeof attrs === 'string') {
    try { attrs = JSON.parse(attrs) } catch { return '' }
  }
  return attrs?.operator || ''
}

// WebSocket 实时刷新 — 区分事件类型，步骤事件增量更新
let logDebounceTimer: number | null = null
let drillRefreshTimer: number | null = null
let instanceRefreshTimer: number | null = null
let instanceRefreshPromise: Promise<void> | null = null
let drillDataLoading = false
let drillDataReloadQueued = false
let componentDestroyed = false
const MONITOR_LOG_LIMIT = 50

function connectWebSocket() {
  if (componentDestroyed) return
  if (ws) ws.close()
  if (!isValidDrill.value) return
  const wsProtocol = window.location.protocol === 'https:' ? 'wss' : 'ws'
  const authStore = useAuthStore()
  const wsUrl = `${wsProtocol}://${window.location.host}/ws/control/${drillId.value}?token=${authStore.token}`

  ws = new WebSocket(wsUrl)
  ws.onmessage = (ev: MessageEvent) => {
    if (componentDestroyed) return
    try {
      // 后端 WritePump 会把消息打包成 JSON 数组批量发送，需逐条处理
      const parsed = JSON.parse(ev.data)
      const messages = Array.isArray(parsed) ? parsed : [parsed]
      messages.forEach(msg => handleWSMessage(msg))
    } catch {
      // 解析失败时兜底全量刷新
      scheduleDrillDataRefresh()
    }
  }
  ws.onerror = () => {
    if (componentDestroyed) return
    startFallbackPolling()
  }
  ws.onclose = () => {
    if (componentDestroyed) return
    if (instance.value?.status === 'running') {
      startFallbackPolling()
    }
  }
}

function handleWSMessage(msg: { type?: string; event_type?: string; event?: string; data?: any; payload?: any }) {
  // 后端 WSMessage 信封使用 type/data 字段，兼容旧格式 event_type/event/payload
  const event = msg.type || msg.event_type || msg.event || ''
  const payload = msg.data || msg.payload || {}

  // 心跳忽略
  if (event === 'ping' || event === 'pong') return

  // 步骤事件携带完整变更信息，优先增量更新，避免每次操作后全量拉取步骤树。
  if (event.startsWith('step_')) {
    const patched = patchLocalStep(payload)
    refreshLogsDebounced()
    if (!patched) {
      const plan = getMonitorRefreshPlan('step-patch-miss')
      if (plan.steps || plan.logs) {
        scheduleStepDataRefresh(250)
      }
    }
    return
  }

  // 演练状态变更：刷新实例详情 + 日志
  if (event.startsWith('drill_')) {
    const plan = getMonitorRefreshPlan('drill-event')
    if (plan.detail) scheduleInstanceDetailRefresh()
    if (plan.logs) refreshLogs()
    return
  }

  // 广播事件：其他指挥员发布/关闭广播时同步控制台状态
  if (event === 'broadcast_update') {
    const enabled = Boolean(payload.enabled)
    const content = String(payload.content ?? '')
    instance.value = instance.value
      ? { ...instance.value, broadcast_enabled: enabled, broadcast_content: content }
      : instance.value
    return
  }

  // 其他事件：只刷新日志
  refreshLogs()
}

function scheduleDrillDataRefresh(delay = 120) {
  if (componentDestroyed) return
  if (drillRefreshTimer) {
    clearTimeout(drillRefreshTimer)
  }
  drillRefreshTimer = window.setTimeout(() => {
    drillRefreshTimer = null
    loadDrillData()
  }, delay)
}

function scheduleStepDataRefresh(delay = 120) {
  if (componentDestroyed) return
  if (drillRefreshTimer) {
    clearTimeout(drillRefreshTimer)
  }
  drillRefreshTimer = window.setTimeout(() => {
    drillRefreshTimer = null
    refreshStepsAndLogs()
  }, delay)
}

function refreshLogsDebounced(delay = 250) {
  if (componentDestroyed) return
  if (logDebounceTimer) {
    clearTimeout(logDebounceTimer)
  }
  logDebounceTimer = window.setTimeout(() => {
    logDebounceTimer = null
    refreshLogs()
  }, delay)
}

function scheduleInstanceDetailRefresh(delay = 180) {
  if (componentDestroyed) return
  if (instanceRefreshTimer) {
    clearTimeout(instanceRefreshTimer)
  }
  instanceRefreshTimer = window.setTimeout(() => {
    instanceRefreshTimer = null
    refreshInstanceDetail()
  }, delay)
}

// 增量更新本地步骤数据（不调 API）
function replaceLocalStep(step: StepInstance) {
  const idx = steps.value.findIndex(s => s.id === step.id)
  if (idx === -1) return
  const newSteps = [...steps.value]
  newSteps[idx] = step
  steps.value = newSteps
}

function applyLocalStepPatch(payload: any): StepInstance | null {
  const result = patchMonitorStepList(steps.value, payload)
  if (!result) return null
  steps.value = result.steps
  return result.previous
}

function patchLocalStep(payload: any): boolean {
  return Boolean(applyLocalStepPatch(payload))
}

// 只刷新实例详情（1 个 API）
async function refreshInstanceDetail() {
  if (instanceRefreshPromise) {
    return instanceRefreshPromise
  }
  instanceRefreshPromise = (async () => {
    try {
      instance.value = await drillApi.getDetail(drillId.value)
    } catch { /* 静默失败 */ }
  })()
  try {
    await instanceRefreshPromise
  } finally {
    instanceRefreshPromise = null
  }
}

// 只刷新日志（1 个 API）
async function refreshLogs() {
  try {
    logs.value = await drillApi.getLogs(drillId.value, MONITOR_LOG_LIMIT)
  } catch { /* 静默失败 */ }
}

async function refreshSteps() {
  let stepsData = await drillApi.getSteps(drillId.value)
  if (componentDestroyed) return
  // 解析 attributes JSON 字符串为对象，解析 pre_step_ids 为数组
  stepsData = stepsData.map((step: StepInstance) => ({
    ...normalizeStepForMonitor(step),
    attributes: parseStepAttributes(step.attributes),
    pre_step_ids: parsePreStepIds(step.pre_step_ids),
  }))
  steps.value = stepsData
}

async function refreshStepsAndLogs() {
  if (componentDestroyed) return
  const plan = getMonitorRefreshPlan('fallback-poll')
  try {
    if (plan.steps) {
      await refreshSteps()
    }
    if (plan.logs && !componentDestroyed) {
      await refreshLogs()
    }
    if (
      !componentDestroyed &&
      instance.value?.status === 'running' &&
      steps.value.length > 0 &&
      steps.value.every(step => terminalStatusSet.has(step.status))
    ) {
      await refreshInstanceDetail()
    }
  } catch { /* 降级刷新失败不阻塞页面操作 */ }
}

function isWebSocketOpen(): boolean {
  return Boolean(ws && ws.readyState === WebSocket.OPEN)
}

function optimisticPatchStep(step: StepInstance, newStatus: StepStatus): StepInstance | null {
  const now = new Date().toISOString()
  return applyLocalStepPatch({
    step_id: step.id,
    new_status: newStatus,
    end_time: ['completed', 'skipped'].includes(newStatus) ? now : undefined,
  })
}

function refreshAfterStepAction(step: StepInstance, newStatus: StepStatus) {
  optimisticPatchStep(step, newStatus)
  settleAfterStepAction()
}

function settleAfterStepAction() {
  refreshLogsDebounced()
  if (!isWebSocketOpen()) {
    const plan = getMonitorRefreshPlan('step-action-fallback')
    if (plan.steps || plan.logs) {
      scheduleStepDataRefresh(800)
    }
  }
}

function rollbackOptimisticStep(previous: StepInstance | null) {
  if (previous) {
    replaceLocalStep(previous)
  } else {
    scheduleStepDataRefresh(0)
  }
}

function startFallbackPolling() {
  if (componentDestroyed) return
  if (refreshTimer) clearInterval(refreshTimer)
  refreshTimer = window.setInterval(() => {
    if (componentDestroyed) {
      stopFallbackPolling()
      return
    }
    if (instance.value?.status === 'running') {
      refreshStepsAndLogs()
    } else {
      stopFallbackPolling()
    }
  }, 5000)
}

function stopFallbackPolling() {
  if (refreshTimer) {
    clearInterval(refreshTimer)
    refreshTimer = null
  }
}

async function loadDrillData() {
  if (componentDestroyed) return
  if (!isValidDrill.value) {
    router.replace('/director/drills')
    return
  }
  if (drillDataLoading) {
    drillDataReloadQueued = true
    return
  }
  if (drillRefreshTimer) {
    clearTimeout(drillRefreshTimer)
    drillRefreshTimer = null
  }
  if (instanceRefreshTimer) {
    clearTimeout(instanceRefreshTimer)
    instanceRefreshTimer = null
  }
  drillDataLoading = true
  try {
    const plan = getMonitorRefreshPlan('initial-load')
    if (plan.detail) {
      instance.value = await drillApi.getDetail(drillId.value)
    }
    if (componentDestroyed) return
    if (!instance.value) {
      ElMessage.error('演练不存在')
      router.back()
      return
    }
    if (plan.steps) {
      await refreshSteps()
    }
    if (componentDestroyed) return

    if (plan.logs) {
      const logsData = await drillApi.getLogs(drillId.value, MONITOR_LOG_LIMIT)
      if (componentDestroyed) return
      logs.value = logsData
    }

    // 连接 WebSocket，演练运行中自动刷新状态
    // 仅在 WebSocket 未连接时建立连接，避免刷新数据时重连导致循环
    if (!ws || ws.readyState !== WebSocket.OPEN) {
      connectWebSocket()
    }
  } catch (error: any) {
    if (componentDestroyed) return
    if (error?.response?.status === 404) {
      ElMessage.error('演练不存在或已删除')
      router.back()
    } else {
      ElMessage.error(error?.message || '加载数据失败')
    }
    console.error('Failed to load drill data:', error)
  } finally {
    drillDataLoading = false
    if (drillDataReloadQueued && !componentDestroyed) {
      drillDataReloadQueued = false
      scheduleDrillDataRefresh(0)
    }
  }
}

// 演练状态乐观更新
function optimisticUpdateInstanceStatus(newStatus: 'pending' | 'running' | 'paused' | 'completed' | 'terminated') {
  if (!instance.value) return
  instance.value = { ...instance.value, status: newStatus }
}

async function handlePause() {
  const previousStatus = instance.value?.status
  optimisticUpdateInstanceStatus('paused')
  try {
    await drillApi.pause(drillId.value)
    ElMessage.success('演练已暂停')
    // 状态已乐观更新，WebSocket 会自动推送日志刷新
    // 仅在 API 成功后延迟刷新，确保数据一致性
    scheduleInstanceDetailRefresh(500)
  } catch (error) {
    // 回滚状态
    if (previousStatus) optimisticUpdateInstanceStatus(previousStatus)
    ElMessage.error('暂停失败')
  }
}

async function handleResume() {
  const previousStatus = instance.value?.status
  optimisticUpdateInstanceStatus('running')
  try {
    await drillApi.resume(drillId.value)
    ElMessage.success('演练已继续')
    scheduleInstanceDetailRefresh(500)
    // 继续后自动开始轮询刷新步骤
    startFallbackPolling()
  } catch (error) {
    if (previousStatus) optimisticUpdateInstanceStatus(previousStatus)
    ElMessage.error('继续失败')
  }
}

async function handleStart() {
  const previousStatus = instance.value?.status
  optimisticUpdateInstanceStatus('running')
  try {
    await drillApi.start(drillId.value)
    ElMessage.success('演练已启动')
    scheduleInstanceDetailRefresh(500)
    // 启动后自动开始轮询刷新步骤
    startFallbackPolling()
  } catch (error) {
    if (previousStatus) optimisticUpdateInstanceStatus(previousStatus)
    ElMessage.error('启动失败')
  }
}

async function handleTerminate() {
  try {
    await drillApi.terminate(drillId.value)
    ElMessage.success('演练已终止')
    router.push('/director')
  } catch (error) {
    ElMessage.error('终止失败')
  }
}

async function handleStartStep(step: StepInstance) {
  try {
    await drillApi.startStep(drillId.value, getStepOperationId(step))
    ElMessage.success('步骤已开始')
    refreshAfterStepAction(step, 'running')
  } catch (error: any) {
    ElMessage.error(error.response?.data?.message || '操作失败')
  }
}

async function confirmStepAction(message: string, action: () => Promise<void>) {
  try {
    await ElMessageBox.confirm(message, '确认操作', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning',
    })
    await action()
  } catch {
    // 取消操作或弹窗关闭，不提示错误
  }
}

async function handleSkipStep(step: StepInstance) {
  try {
    await drillApi.skipStep(drillId.value, getStepOperationId(step), 'director skipped')
    ElMessage.success('步骤已跳过')
    refreshAfterStepAction(step, 'skipped')
  } catch (error: any) {
    ElMessage.error(error.response?.data?.message || '操作失败')
  }
}

async function handleResumeTask(step: StepInstance) {
  try {
    await drillApi.resumeTask(drillId.value, getStepOperationId(step))
    ElMessage.success('任务已重新派发')
    refreshAfterStepAction(step, 'running')
  } catch (error: any) {
    ElMessage.error(error.response?.data?.message || '操作失败')
  }
}

async function handleDirectorComplete(step: StepInstance) {
  const previous = optimisticPatchStep(step, 'completed')
  try {
    // pending 状态下后端 CompleteStep 会校验失败,自动降级为强制完成
    if (step.status === 'pending') {
      await drillApi.forceCompleteStep(drillId.value, getStepOperationId(step), `指挥组完成任务：${step.name}`)
      ElMessage.success(`步骤「${step.name}」已完成`)
    } else {
      await drillApi.completeStep(drillId.value, getStepOperationId(step), '指挥组完成任务')
      ElMessage.success('步骤已完成')
    }
    settleAfterStepAction()
  } catch (error: any) {
    rollbackOptimisticStep(previous)
    ElMessage.error(error.response?.data?.message || error.message || '操作失败')
  }
}

async function handleForceComplete(step: StepInstance) {
  const previous = optimisticPatchStep(step, 'completed')
  try {
    await drillApi.forceCompleteStep(drillId.value, getStepOperationId(step), `指挥组强制完成步骤：${step.name}`)
    ElMessage.success(`步骤「${step.name}」已强制完成`)
  } catch (error) {
    rollbackOptimisticStep(previous)
    ElMessage.error('强制完成失败')
  }
}

function showStepDetail(step: StepInstance) {
  selectedStep.value = step
  detailEditing.value = false
  detailVisible.value = true
}

function enterEditMode() {
  if (!selectedStep.value) return
  const s = selectedStep.value
  // 逐字段赋值(避免直接替换 reactive 对象丢失响应性)
  editForm.executor_team = s.executor_team || ''
  editForm.assignee_names = s.assignee_names || ''
  editForm.remark = ''
  const attrs = s.attributes || {}
  editForm.attributes.operation_guide = attrs.operation_guide || ''
  editForm.attributes.verification_method = attrs.verification_method || ''
  editForm.attributes.fallback_measures = attrs.fallback_measures || ''
  editForm.attributes.responsible_department = attrs.responsible_department || ''
  editForm.attributes.cooperating_department = attrs.cooperating_department || ''
  editForm.attributes.operator = attrs.operator || ''
  editForm.attributes.reviewer = attrs.reviewer || ''
  detailEditing.value = true
  ensureUserOptions()
}

function cancelEditMode() {
  detailEditing.value = false
}

async function saveStepInfo() {
  if (!selectedStep.value) return
  const s = selectedStep.value
  const opId = getStepOperationId(s)
  detailSaving.value = true
  try {
    // reactive 对象直接读取,无需 .value
    const cleanedAttrs: Record<string, string> = {}
    Object.entries(editForm.attributes).forEach(([k, v]) => {
      if (v && String(v).trim()) cleanedAttrs[k] = String(v).trim()
    })
    console.log('[StepEdit] cleanedAttrs =', cleanedAttrs, 'remark =', editForm.remark)
    await drillApi.updateStepInfo(drillId.value, opId, {
      attributes: cleanedAttrs,
      remark: editForm.remark,
    })
    ElMessage.success('步骤信息已保存')
    detailEditing.value = false
    await loadDrillData()
    // 强制清缓存:重新从最新数据里拿一份
    const refreshed = steps.value.find(x => x.id === s.id)
    if (refreshed) {
      // 显式拷贝,避免引用旧对象
      selectedStep.value = { ...refreshed }
    }
  } catch (error: any) {
    console.error('[StepEdit] save error', error)
    ElMessage.error(error.response?.data?.message || '保存失败')
  } finally {
    detailSaving.value = false
  }
}

onMounted(() => {
  componentDestroyed = false
  loadDrillData()
})

onUnmounted(() => {
  componentDestroyed = true
  if (ws) {
    ws.close()
    ws = null
  }
  stopFallbackPolling()
  if (drillRefreshTimer) {
    clearTimeout(drillRefreshTimer)
    drillRefreshTimer = null
  }
  if (logDebounceTimer) {
    clearTimeout(logDebounceTimer)
    logDebounceTimer = null
  }
  if (instanceRefreshTimer) {
    clearTimeout(instanceRefreshTimer)
    instanceRefreshTimer = null
  }
})
</script>

<style scoped lang="scss">
@use '@/styles/layout' as *;
@use '@/styles/variables' as *;

.detail-toolbar {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 1px dashed #e6e8eb;
}

.page-container {
  @include page-container;
  position: relative;
  padding: 18px 20px 28px;
  background:
    linear-gradient(90deg, rgba(24, 144, 255, 0.045) 1px, transparent 1px),
    linear-gradient(180deg, rgba(24, 144, 255, 0.045) 1px, transparent 1px),
    linear-gradient(135deg, #f9fcff 0%, #eef5fc 48%, #f8fafc 100%);
  background-size: 28px 28px, 28px 28px, auto;

  .page-main {
    @include page-content;
    max-width: 1280px;
    margin: 0 auto;
  }

  .header-card {
    @include card-compact;
    position: relative;
    overflow: hidden;
    padding: 0;
    margin-bottom: $spacing-lg;
    border-radius: $radius-lg;
    border: 1px solid rgba(24, 144, 255, 0.14);
    // 白底叠加极淡对角渐变，营造精致深度
    background:
      linear-gradient(135deg, rgba(24, 144, 255, 0.03) 0%, transparent 45%, rgba(82, 196, 26, 0.02) 100%),
      rgba(255, 255, 255, 0.98);
    box-shadow:
      0 12px 32px rgba(29, 45, 68, 0.08),
      0 2px 8px rgba(24, 144, 255, 0.05),
      inset 0 1px 0 rgba(255, 255, 255, 0.9);

    // 顶部三色渐变光带（蓝→青→绿，呼应运行态与主色）
    &::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 3px;
      background: linear-gradient(90deg,
        rgba(24, 144, 255, 0) 0%,
        $color-accent 18%,
        #55C3D3 50%,
        $color-success 82%,
        rgba(82, 196, 26, 0) 100%
      );
      opacity: 0.9;
      z-index: 3;
    }

    // 左侧状态色带 —— 视觉锚点
    &::after {
      content: '';
      position: absolute;
      left: 0;
      top: 3px;
      bottom: 0;
      width: 3px;
      background: linear-gradient(180deg, #55C3D3 0%, $color-accent 60%, rgba(24, 144, 255, 0.25) 100%);
      z-index: 2;
    }

    :deep(.el-card__body) {
      position: relative;
      z-index: 1;
      padding: 24px 28px 22px 32px;
      background: transparent;
    }

    .header-content {
      display: grid;
      grid-template-columns: minmax(0, 1.1fr) auto;
      grid-template-rows: auto auto auto;
      grid-template-areas:
        "title-row    control-buttons"
        "metric-strip progress-wrap"
        "broadcast-bar broadcast-bar";
      align-items: center;
      gap: $spacing-base 0;
      column-gap: $spacing-lg;

      // ─── 标题行 ───
      .title-row {
        grid-area: title-row;
        display: flex;
        align-items: center;
        gap: $spacing-md;
        flex-wrap: wrap;
      }

      .drill-name {
        position: relative;
        font-size: 28px;
        font-weight: $font-weight-bold;
        margin: 0;
        padding-left: 14px;
        line-height: 1.2;
        letter-spacing: 0.5px;
        // 深→蓝渐变文字，与冷调基底呼应
        background: linear-gradient(135deg, #1D2129 0%, #096DD9 55%, #1890FF 100%);
        -webkit-background-clip: text;
        background-clip: text;
        -webkit-text-fill-color: transparent;

        // 左侧装饰发光竖线
        &::before {
          content: '';
          position: absolute;
          left: 0;
          top: 5px;
          bottom: 5px;
          width: 4px;
          border-radius: 2px;
          background: linear-gradient(180deg, #55C3D3 0%, $color-accent 100%);
          box-shadow: 0 0 10px rgba(85, 195, 211, 0.45);
        }
      }

      // ─── 控制按钮区 ───
      .control-buttons {
        grid-area: control-buttons;
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
        justify-content: flex-end;
        align-items: center;

        :deep(.el-button) {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          height: 34px;
          padding: 0 14px;
          border-radius: $radius-md;
          font-size: 13px;
          font-weight: $font-weight-medium;
          letter-spacing: 0.2px;
          transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
          background: #ffffff;

          .el-icon {
            font-size: 14px;
          }
        }

        :deep(.el-button + .el-button) {
          margin-left: 0;
        }

        // 大屏按钮 - 主色调（蓝色系）
        .screen-entry-button,
        .screen-entry-primary {
          color: $color-accent;
          border: 1px solid rgba(24, 144, 255, 0.4);
          background: rgba(24, 144, 255, 0.04);

          &:hover,
          &:focus {
            color: #ffffff;
            border-color: $color-accent;
            background: $color-accent;
            box-shadow: 0 4px 12px rgba(24, 144, 255, 0.25);
            transform: translateY(-1px);
          }

          &:active {
            transform: translateY(0);
            background: $color-accent-hover;
          }
        }

        // 大屏2按钮 - 科技绿
        .screen-entry-cyber {
          color: $color-success;
          border: 1px solid rgba(82, 196, 26, 0.4);
          background: rgba(82, 196, 26, 0.04);

          &:hover,
          &:focus {
            color: #ffffff;
            border-color: $color-success;
            background: $color-success;
            box-shadow: 0 4px 12px rgba(82, 196, 26, 0.25);
            transform: translateY(-1px);
          }

          &:active {
            transform: translateY(0);
            background: #389e0d;
          }
        }

        // 大屏3按钮 - 霓虹紫（与蓝/绿明确区分）
        .screen-entry-violet {
          color: #722ED1;
          border: 1px solid rgba(114, 46, 209, 0.4);
          background: linear-gradient(135deg, rgba(114, 46, 209, 0.06) 0%, rgba(146, 84, 222, 0.04) 100%);

          &:hover,
          &:focus {
            color: #ffffff;
            border-color: #722ED1;
            background: linear-gradient(135deg, #722ED1 0%, #9254DE 100%);
            box-shadow: 0 4px 14px rgba(114, 46, 209, 0.35);
            transform: translateY(-1px);
          }

          &:active {
            transform: translateY(0);
            background: #5318AB;
          }
        }

        // 大屏4按钮 - 极光青（延续科技感并与前三个入口区分）
        .screen-entry-aqua {
          color: #08979C;
          border: 1px solid rgba(8, 151, 156, 0.42);
          background: linear-gradient(135deg, rgba(8, 151, 156, 0.07) 0%, rgba(54, 207, 201, 0.04) 100%);

          &:hover,
          &:focus {
            color: #ffffff;
            border-color: #08979C;
            background: linear-gradient(135deg, #08979C 0%, #13C2C2 100%);
            box-shadow: 0 4px 14px rgba(8, 151, 156, 0.3);
            transform: translateY(-1px);
          }

          &:active {
            transform: translateY(0);
            background: #006D75;
          }
        }

        // 开始按钮 - 绿色系（修复 background:#fff 覆盖导致的白字不可见）
        :deep(.el-button--success) {
          color: $color-success;
          border: 1px solid rgba(82, 196, 26, 0.4);
          background: rgba(82, 196, 26, 0.04);

          &:hover,
          &:focus {
            color: #ffffff;
            border-color: $color-success;
            background: $color-success;
            box-shadow: 0 4px 12px rgba(82, 196, 26, 0.25);
            transform: translateY(-1px);
          }

          &:active {
            transform: translateY(0);
            background: #389e0d;
          }
        }

        // 暂停按钮 - 橙色警告系
        :deep(.el-button--warning) {
          color: $color-warning;
          border: 1px solid rgba(250, 173, 20, 0.4);
          background: rgba(250, 173, 20, 0.04);

          &:hover,
          &:focus {
            color: #ffffff;
            border-color: $color-warning;
            background: $color-warning;
            box-shadow: 0 4px 12px rgba(250, 173, 20, 0.25);
            transform: translateY(-1px);
          }

          &:active {
            transform: translateY(0);
            background: #d48806;
          }
        }

        // 终止按钮 - 红色危险系
        :deep(.el-button--danger) {
          color: $color-error;
          border: 1px solid rgba(255, 77, 79, 0.4);
          background: rgba(255, 77, 79, 0.04);

          &:hover,
          &:focus {
            color: #ffffff;
            border-color: $color-error;
            background: $color-error;
            box-shadow: 0 4px 12px rgba(255, 77, 79, 0.25);
            transform: translateY(-1px);
          }

          &:active {
            transform: translateY(0);
            background: #cf1322;
          }
        }

        // ActionConfirm 组件内的按钮样式继承
        :deep(.action-confirm-trigger) {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          height: 34px;
          padding: 0 14px;
          border-radius: $radius-md;
          font-size: 13px;
          font-weight: $font-weight-medium;
          letter-spacing: 0.2px;
          transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
        }
      }

      // ─── 指标条（卡片块风格，hover 发光）───
      .metric-strip {
        grid-area: metric-strip;
        display: flex;
        align-items: stretch;
        gap: 10px;
        padding-right: $spacing-xl;
        position: relative;

        // 与右侧进度区的分隔线
        &::after {
          content: '';
          position: absolute;
          right: 0;
          top: 6px;
          bottom: 6px;
          width: 1px;
          background: linear-gradient(180deg,
            transparent 0%,
            rgba(24, 144, 255, 0.2) 50%,
            transparent 100%
          );
        }
      }

      .metric-item {
        position: relative;
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        justify-content: center;
        padding: 8px 16px;
        min-width: 104px;
        border-radius: $radius-md;
        background: linear-gradient(135deg, rgba(24, 144, 255, 0.035), rgba(24, 144, 255, 0.008));
        border: 1px solid rgba(24, 144, 255, 0.07);
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);

        &:hover {
          background: linear-gradient(135deg, rgba(24, 144, 255, 0.09), rgba(24, 144, 255, 0.03));
          border-color: rgba(24, 144, 255, 0.22);
          transform: translateY(-1px);
          box-shadow: 0 6px 16px rgba(24, 144, 255, 0.12);

          .metric-label { color: $color-accent; }

          strong {
            color: $color-accent;
            text-shadow: 0 0 18px rgba(24, 144, 255, 0.35);
          }
        }

        .metric-label {
          display: block;
          color: $text-tertiary;
          font-size: 10px;
          margin-bottom: 6px;
          font-weight: $font-weight-semibold;
          letter-spacing: 1px;
          text-transform: uppercase;
          transition: color 0.25s ease;
        }

        strong {
          color: $text-primary;
          font-size: 26px;
          line-height: 1;
          font-family: $font-family-mono;
          font-weight: $font-weight-bold;
          letter-spacing: 0.5px;
          transition: all 0.25s ease;
          text-shadow: 0 1px 2px rgba(29, 45, 68, 0.08);
        }

        // 异常项 - 红色卡片块强化警示
        &.metric-item-issue {
          background: linear-gradient(135deg, rgba(255, 77, 79, 0.08), rgba(255, 77, 79, 0.02));
          border-color: rgba(255, 77, 79, 0.25);

          strong {
            color: $color-error;
            text-shadow: 0 0 14px rgba(255, 77, 79, 0.4);
          }

          .metric-label {
            color: $color-error;
          }

          &:hover {
            background: linear-gradient(135deg, rgba(255, 77, 79, 0.14), rgba(255, 77, 79, 0.05));
            border-color: rgba(255, 77, 79, 0.4);
            box-shadow: 0 6px 16px rgba(255, 77, 79, 0.18);

            strong { color: $color-error; }
            .metric-label { color: $color-error; }
          }
        }
      }

      // ─── 大屏广播：一条横贯头部的播报控制条 ───
      .broadcast-bar {
        grid-area: broadcast-bar;
        display: flex;
        align-items: center;
        gap: 12px;
        margin-top: 4px;
        padding: 8px 14px;
        border: 1px solid rgba(9, 109, 217, 0.16);
        border-radius: 10px;
        background: linear-gradient(90deg, rgba(9, 109, 217, 0.05), rgba(85, 195, 211, 0.03) 60%, transparent);

        .broadcast-label {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          flex: 0 0 auto;
          color: $text-secondary;
          font-size: 13px;
          font-weight: $font-weight-semibold;
          letter-spacing: 1px;
        }

        .broadcast-led {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: $text-tertiary;
          transition: background 0.25s ease, box-shadow 0.25s ease;

          &.is-on {
            background: #13c2c2;
            box-shadow: 0 0 8px rgba(19, 194, 194, 0.75);
          }
        }

        .broadcast-input {
          flex: 1 1 auto;
          min-width: 0;
        }

        .broadcast-count {
          color: $text-tertiary;
          font-size: 12px;
          font-family: $font-family-mono;
        }

        .broadcast-switch {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          flex: 0 0 auto;
        }

        .broadcast-switch-text {
          color: $text-secondary;
          font-size: 12px;
        }

        .broadcast-publish {
          flex: 0 0 auto;
        }
      }

      // ─── 进度区 ───
      .progress-wrap {
        grid-area: progress-wrap;
        display: flex;
        flex-direction: column;
        gap: 8px;
        min-width: 280px;
        padding-left: $spacing-xl;

        .progress-head {
          display: flex;
          align-items: baseline;
          justify-content: space-between;
          gap: $spacing-md;
        }

        .progress-label {
          font-size: 10px;
          color: $text-tertiary;
          font-weight: $font-weight-semibold;
          letter-spacing: 1px;
          text-transform: uppercase;
        }

        .progress-pct {
          color: $color-accent;
          font-family: $font-family-mono;
          font-size: 20px;
          font-weight: $font-weight-bold;
          letter-spacing: 0.3px;
          transition: color 0.25s ease;
          text-shadow: 0 0 12px rgba(24, 144, 255, 0.25);

          &.is-success {
            color: $color-success;
            text-shadow: 0 0 12px rgba(82, 196, 26, 0.3);
          }
        }

        :deep(.el-progress) {
          flex: 1;
          display: flex;
          align-items: center;
          width: 100%;
        }

        :deep(.el-progress-bar) {
          flex: 1;
        }

        :deep(.el-progress-bar__outer) {
          background-color: rgba(24, 144, 255, 0.08);
          border-radius: 6px;
        }

        :deep(.el-progress-bar__inner) {
          border-radius: 6px;
          background: linear-gradient(90deg,
            $color-accent 0%,
            #55C3D3 50%,
            $color-success 100%
          );
          position: relative;
          overflow: hidden;
          transition: width 0.6s cubic-bezier(0.4, 0, 0.2, 1);

          // 顶部高光层
          &::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            height: 50%;
            background: linear-gradient(180deg, rgba(255, 255, 255, 0.5), transparent);
            border-radius: 6px 6px 0 0;
          }

          // 流光动画
          &::after {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            width: 60%;
            height: 100%;
            background: linear-gradient(90deg,
              transparent 0%,
              rgba(255, 255, 255, 0.5) 50%,
              transparent 100%
            );
            transform: translateX(-180%);
            animation: monitor-progress-shine 2.8s ease-in-out infinite;
          }
        }
      }
    }
  }

  .issue-card {
    margin-bottom: $spacing-base;
    border-color: rgba(245, 108, 108, 0.3);

    :deep(.el-card__body) {
      padding: $spacing-sm;
    }

    .issue-header {
      display: flex;
      align-items: center;
      gap: $spacing-xs;

      .issue-icon {
        color: #f56c6c;
        font-size: $font-size-base;
      }

      .issue-title {
        font-size: $font-size-base;
        font-weight: $font-weight-semibold;
        color: #f56c6c;
      }
    }

  .issue-list {
    display: flex;
    flex-direction: column;
    gap: $spacing-sm;

    .issue-item {
      :deep(.el-alert__content) {
        padding-right: $spacing-sm;
      }

      .issue-actions {
        display: flex;
        gap: $spacing-sm;
        margin-top: $spacing-sm;

        :deep(.el-button) {
          display: flex;
          align-items: center;
          gap: 4px;
        }
      }
    }
  }
    }
  }

  .running-card {
    @include card-compact;
    padding: 0;
    overflow: hidden;
    margin-bottom: $spacing-base;
    border: 1px solid rgba(24, 144, 255, 0.12);
    border-radius: $radius-md;
    background: rgba(255, 255, 255, 0.92);
    box-shadow: 0 10px 26px rgba(29, 45, 68, 0.07);

    :deep(.el-card__header) {
      padding: 16px 22px;
      border-bottom: 1px solid rgba(24, 144, 255, 0.1);
      background:
        linear-gradient(90deg, rgba(24, 144, 255, 0.06), transparent 54%),
        #ffffff;
    }

    :deep(.el-card__body) {
      padding: 22px;
    }

    .running-header {
      display: flex;
      align-items: center;
      gap: $spacing-sm;

      .running-icon {
        color: #67c23a;
        font-size: $font-size-base;
        filter: drop-shadow(0 0 6px rgba(103, 194, 58, 0.32));
      }

      .running-title {
        font-size: $font-size-base;
        font-weight: $font-weight-semibold;
        color: $text-primary;
      }
    }

    .running-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
      gap: $spacing-base;
    }

    .step-card {
      position: relative;
      overflow: hidden;
      border: 1px solid rgba(24, 144, 255, 0.12);
      border-radius: $radius-md;
      background:
        linear-gradient(135deg, rgba(248, 252, 255, 0.96) 0%, rgba(255, 255, 255, 0.98) 100%);
      box-shadow:
        0 10px 24px rgba(15, 43, 72, 0.08),
        0 2px 8px rgba(24, 144, 255, 0.04),
        inset 0 1px 0 rgba(255, 255, 255, 0.9);
      transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);

      &:hover {
        transform: translateY(-4px);
        border-color: rgba(24, 144, 255, 0.24);
        box-shadow:
          0 16px 32px rgba(15, 43, 72, 0.12),
          0 4px 12px rgba(24, 144, 255, 0.08),
          inset 0 1px 0 rgba(255, 255, 255, 0.95);
      }

      :deep(.el-card__body) {
        padding: $spacing-base $spacing-lg;
      }

      .step-card-accent {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        height: 4px;
        background: linear-gradient(90deg, #1e88ff, #29d3ff, #4ddc86);
        box-shadow: 0 2px 8px rgba(30, 136, 255, 0.32);
        animation: shimmer 2s ease-in-out infinite;
      }

      .step-info {
        margin-bottom: $spacing-lg;
        padding-top: 8px;

        .step-name {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 16px;
          font-weight: $font-weight-semibold;
          color: $text-primary;
          margin-bottom: $spacing-md;
          line-height: 1.5;

          .step-seq {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            min-width: 42px;
            height: 26px;
            padding: 0 10px;
            border-radius: 8px;
            color: #0f65c7;
            background:
              linear-gradient(135deg, rgba(24, 144, 255, 0.12), rgba(30, 136, 255, 0.08));
            font-family: $font-family-mono;
            font-size: 13px;
            font-weight: $font-weight-medium;
            letter-spacing: 0.5px;
            border: 1px solid rgba(24, 144, 255, 0.16);
          }
        }

        .step-meta {
          display: flex;
          align-items: center;
          gap: $spacing-md;
          flex-wrap: wrap;

          .step-meta-item {
            display: inline-flex;
            align-items: center;
            gap: 8px;
            min-height: 32px;
            padding: 6px 12px;
            border-radius: $radius-base;
            background:
              linear-gradient(135deg, rgba(241, 245, 250, 0.8), rgba(246, 250, 255, 0.6));
            font-size: $font-size-xs;
            color: $text-secondary;
            border: 1px solid rgba(24, 144, 255, 0.08);
            box-shadow: 0 1px 3px rgba(24, 144, 255, 0.06);

            > span:first-child {
              color: $text-tertiary;
              font-weight: $font-weight-medium;
            }

            :deep(.el-tag) {
              border-radius: 6px;
              font-weight: $font-weight-medium;
              letter-spacing: 0.3px;
            }

            strong {
              color: $text-primary;
              font-weight: $font-weight-semibold;
            }
          }
        }
      }

      .step-actions {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
        grid-template-rows: 1fr; // 强制所有按钮在同一高度行
        align-items: stretch; // 强制所有grid子项拉伸到相同高度
        justify-items: stretch; // 强制所有grid子项拉伸到相同宽度
        gap: 12px;
        padding-top: 8px;
        width: 100%;

        // 覆盖所有Element Plus按钮类型和尺寸组合
        :deep(.el-button),
        :deep(.el-button.el-button--small),
        :deep(.el-button.el-button--default),
        :deep(.el-button.el-button--large),
        :deep(.el-button.el-button--success),
        :deep(.el-button.el-button--primary),
        :deep(.el-button.el-button--warning),
        :deep(.el-button.el-button--danger),
        :deep(.el-button.el-button--info),
        :deep(button.el-button) {
          display: flex !important;
          align-items: center !important;
          justify-content: center !important;
          width: 100% !important;
          min-width: 120px !important;
          height: 40px !important;
          min-height: 40px !important;
          max-height: 40px !important;
          line-height: 1 !important;
          padding: 0 20px !important;
          border-radius: $radius-md !important;
          border-width: 1px !important;
          border-style: solid !important;
          box-sizing: border-box !important;
          font-size: 14px !important;
          font-weight: $font-weight-semibold !important;
          letter-spacing: 0.5px !important;
          box-shadow:
            0 4px 12px rgba(24, 144, 255, 0.15),
            0 2px 4px rgba(24, 144, 255, 0.08),
            inset 0 1px 0 rgba(255, 255, 255, 0.5) !important;
          transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1) !important;
          position: relative;
          overflow: hidden;
          margin: 0 !important;

          &::before {
            content: '';
            position: absolute;
            top: 0;
            left: -100%;
            width: 100%;
            height: 100%;
            background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent);
            transition: left 0.5s ease;
          }

          &:hover::before {
            left: 100%;
          }

          &:hover {
            transform: translateY(-2px);
            box-shadow:
              0 8px 20px rgba(24, 144, 255, 0.25),
              0 4px 8px rgba(24, 144, 255, 0.15),
              inset 0 1px 0 rgba(255, 255, 255, 0.6) !important;
          }

          &:active {
            transform: translateY(-1px);
            box-shadow:
              0 4px 12px rgba(24, 144, 255, 0.2),
              0 2px 4px rgba(24, 144, 255, 0.12),
              inset 0 1px 0 rgba(255, 255, 255, 0.5) !important;
          }

          span {
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            gap: 8px !important;
            width: 100% !important;
          }

          .el-icon {
            font-size: 16px !important;
            display: inline-flex !important;
            align-items: center !important;
            justify-content: center !important;
          }
        }

        .parent-hint {
          grid-column: 1 / -1;
          font-size: $font-size-xs;
          color: $text-tertiary;
          font-style: italic;
          padding: 8px 0;
          text-align: center;
        }
      }
    }

    @keyframes shimmer {
      0%, 100% {
        opacity: 1;
        filter: brightness(1);
      }
      50% {
        opacity: 0.85;
        filter: brightness(1.1);
      }
    }
  }

  .steps-card,
  .logs-card {
    @include card-compact;
    padding: 0;
    overflow: hidden;
    margin-bottom: $spacing-base;
    border: 1px solid rgba(24, 144, 255, 0.1);
    border-radius: $radius-md;
    background: rgba(255, 255, 255, 0.94);
    box-shadow: 0 10px 26px rgba(29, 45, 68, 0.07);

    :deep(.el-card__header) {
      padding: 15px 22px;
      border-bottom: 1px solid rgba(24, 144, 255, 0.1);
      background:
        linear-gradient(90deg, rgba(24, 144, 255, 0.05), transparent 50%),
        #ffffff;
    }

    :deep(.el-card__body) {
      padding: 18px 22px 22px;
    }

    .card-title {
      font-size: $font-size-base;
      font-weight: $font-weight-semibold;
      color: $text-primary;
    }

    :deep(.el-table) {
      background: $bg-secondary;
      color: $text-primary;
      border-radius: $radius-base;
      overflow: hidden;
      border: 1px solid rgba(24, 144, 255, 0.08);

      .el-table__header th {
        background: #f6faff;
        color: $text-secondary;
        font-weight: $font-weight-semibold;
      }

      .el-table__row td {
        background: $bg-secondary;
        border-color: $border-color-light;
      }

      .el-table__row--striped td {
        background: rgba(26, 31, 46, 0.5);
      }
    }
  }

  .steps-card-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: $spacing-base;
    flex-wrap: wrap;

    .steps-card-title-area {
      display: flex;
      align-items: center;
      gap: $spacing-base;
      flex-wrap: wrap;
    }

    .depth-legend {
      display: flex;
      gap: $spacing-xs;
    }

    .legend-item {
      display: inline-flex;
      align-items: center;
      font-size: 11px;
      padding: 2px 8px;
      border-radius: 999px;
      color: #fff;
      font-weight: $font-weight-medium;
    }

    .legend-phase { background: var(--el-color-primary); }
    .legend-link { background: var(--el-color-success); }
    .legend-task { background: var(--el-color-warning); }
    .legend-step { background: #64748B; }

    .steps-card-actions {
      display: flex;
      gap: 4px;
    }
  }

  // 深度徽章（步骤名列内）
  .depth-badge {
    display: inline-flex; align-items: center; gap: 0;
    margin-right: 8px; flex-shrink: 0;
    height: 20px; border-radius: 3px;
    font-size: 11px; font-weight: 700;
    letter-spacing: 0.5px; white-space: nowrap;
    overflow: hidden;
    line-height: 1;

    .depth-label {
      padding: 0 5px;
    }
    .depth-num {
      display: inline-flex; align-items: center; justify-content: center;
      min-width: 16px; height: 20px;
      padding: 0 3px;
      font-size: 10px; font-weight: 800;
      font-family: $font-family-mono;
    }
  }

  // 各层级配色
  .depth-badge-0 { background: rgba(24, 144, 255, 0.1); color: #1890ff; .depth-num { background: #1890ff; color: #fff; } }
  .depth-badge-1 { background: rgba(82, 196, 26, 0.1); color: #52c41a; .depth-num { background: #52c41a; color: #fff; } }
  .depth-badge-2 { background: rgba(250, 173, 20, 0.1); color: #faad14; .depth-num { background: #faad14; color: #fff; } }
  .depth-badge-3 { background: rgba(100, 116, 139, 0.12); color: #64748b; .depth-num { background: #64748b; color: #fff; } }

  .step-name-text {
    font-size: 13px;
  }

  .name-depth-0 {
    font-weight: $font-weight-bold;
    color: var(--el-color-primary-dark-2);
  }

  .name-depth-1 {
    font-weight: $font-weight-semibold;
    color: var(--el-color-success-dark-2);
  }

  .name-depth-2 {
    font-weight: $font-weight-medium;
    color: $text-secondary;
  }

  .name-depth-3 {
    font-weight: $font-weight-regular;
    color: $text-tertiary;
    font-size: 12px;
  }

  // 表格行按深度的视觉区分
  :deep(.el-table) {
    // 展开箭头样式优化
    .el-table__expand-icon {
      font-size: 13px;
      color: $text-tertiary;
      transition: color 0.2s, transform 0.2s;

      &:hover {
        color: var(--el-color-primary);
      }
    }

    .el-table__expand-icon--expanded {
      color: var(--el-color-primary);
    }

    // ===== 步骤名列布局 - 树形结构 =====
    .name-col {
      // 树形引导线配色（定义在 td 上，竖线与横肘共享，便于 hover 联动）
      --tree-line: rgba(96, 128, 156, 0.22);
      --tree-line-strong: rgba(24, 144, 255, 0.45);
    }
    .name-col .cell {
      display: flex;
      align-items: center;
      width: 100%;
      // 移除该列默认左内边距，让缩进通道与引导线坐标系对齐
      padding-left: 0;
    }

    .step-name-cell {
      position: relative;
      display: flex;
      align-items: center;
      gap: 8px;
      overflow: hidden;
      box-sizing: border-box;
      flex: 1 1 auto;
      min-width: 0;
    }

    .step-expand-toggle,
    .step-expand-spacer {
      position: relative;
      z-index: 1;
      flex: 0 0 18px;
      width: 18px;
      min-width: 18px;
      height: 18px;
      padding: 0;
    }

    .step-expand-toggle {
      color: $text-tertiary;

      &:hover {
        color: var(--el-color-primary);
      }
    }

    .depth-badge,
    .step-name-text {
      position: relative;
      z-index: 1;
    }

    // 按层级递进缩进 - 每级 22px
    .step-depth-0 .name-col .step-name-cell { padding-left: 10px; }
    .step-depth-1 .name-col .step-name-cell { padding-left: 22px; }
    .step-depth-2 .name-col .step-name-cell { padding-left: 44px; }
    .step-depth-3 .name-col .step-name-cell { padding-left: 66px; }

    // 树形竖向引导线 - 每个祖先层级一条竖线，画在 td 上保证跨行连续
    .step-depth-1 .name-col {
      background-image:
        linear-gradient(90deg, transparent 10px, var(--tree-line) 10px 11px, transparent 11px);
    }
    .step-depth-2 .name-col {
      background-image:
        linear-gradient(90deg, transparent 10px, var(--tree-line) 10px 11px, transparent 11px),
        linear-gradient(90deg, transparent 32px, var(--tree-line) 32px 33px, transparent 33px);
    }
    .step-depth-3 .name-col {
      background-image:
        linear-gradient(90deg, transparent 10px, var(--tree-line) 10px 11px, transparent 11px),
        linear-gradient(90deg, transparent 32px, var(--tree-line) 32px 33px, transparent 33px),
        linear-gradient(90deg, transparent 54px, var(--tree-line) 54px 55px, transparent 55px);
    }

    // 树形横向连接肘 - 从最近一条竖线拐向节点内容
    .step-name-cell::after {
      content: '';
      position: absolute;
      top: 50%;
      height: 1px;
      background: var(--tree-line);
      pointer-events: none;
      display: none; // 默认隐藏，仅缩进层级显示
    }
    .step-depth-1 .name-col .step-name-cell::after,
    .step-depth-2 .name-col .step-name-cell::after,
    .step-depth-3 .name-col .step-name-cell::after { display: block; }
    .step-depth-1 .name-col .step-name-cell::after { left: 11px; width: 11px; }
    .step-depth-2 .name-col .step-name-cell::after { left: 33px; width: 11px; }
    .step-depth-3 .name-col .step-name-cell::after { left: 55px; width: 11px; }

    // 步骤名列左侧色带（保留层级配色）
    .step-depth-0 .name-col { border-left: 3px solid var(--el-color-primary); }
    .step-depth-1 .name-col { border-left: 3px solid var(--el-color-success); }
    .step-depth-2 .name-col { border-left: 3px solid var(--el-color-warning); }
    .step-depth-3 .name-col { border-left: 3px solid var(--el-color-info-light-5); }

    // 行背景色按深度微弱区分
    .step-depth-0 td { background: rgba(24, 144, 255, 0.04); }
    .step-depth-1 td { background: rgba(82, 196, 26, 0.03); }
    .step-depth-2 td { background: rgba(250, 173, 20, 0.02); }

    // hover 时引导线高亮，强化树形感知
    .el-table__body tr:hover > .name-col {
      --tree-line: var(--tree-line-strong);
    }

    // 一键跟踪定位：目标行青蓝脉冲 + 名称列左侧光带，帮助视线立刻锁定
    .el-table__row.row-tracked > td {
      background-color: rgba(24, 144, 255, 0.1);
      animation: tracked-row-pulse 1s ease-in-out 3;
    }

    .el-table__row.row-tracked > td.name-col {
      border-left-color: var(--el-color-primary);
      box-shadow: inset 6px 0 12px -4px rgba(24, 144, 255, 0.55);
    }

    @keyframes tracked-row-pulse {
      0%, 100% { background-color: rgba(24, 144, 255, 0.07); }
      50% { background-color: rgba(24, 144, 255, 0.2); }
    }
  }

  .parent-status-text {
    font-size: 12px;
    color: $text-secondary;
  }

  .parent-hint {
    font-size: 11px;
    color: $text-tertiary;
    font-style: italic;
  }

  .logs-card {
    .log-content {
      display: flex;
      align-items: center;
      gap: $spacing-sm;
      flex-wrap: wrap;
      font-size: $font-size-sm;

      .log-step,
      .log-operator {
        color: $text-secondary;
      }
    }

    .log-remark {
      margin-top: $spacing-xs;
      font-size: $font-size-sm;
      color: $text-tertiary;
      line-height: 1.6;
    }

    .empty-tip {
      text-align: center;
      color: $text-tertiary;
      padding: $spacing-base;
    }
  }

@media (max-width: 920px) {
  .page-container {
    padding: $spacing-base;

    .header-card {
      .header-content {
        grid-template-columns: 1fr;
        grid-template-areas:
          "title-row"
          "control-buttons"
          "metric-strip"
          "progress-wrap"
          "broadcast-bar";

        .control-buttons {
          justify-content: flex-start;
        }

        // 竖屏下移除指标条与进度区之间的竖向分隔线
        .metric-strip {
          padding-right: 0;

          &::after {
            display: none;
          }
        }

        .progress-wrap {
          padding-left: 0;
        }

        .broadcast-bar {
          flex-wrap: wrap;

          .broadcast-input {
            flex: 1 1 100%;
            order: 2;
          }
        }
      }
    }
  }
}

@media (max-width: 640px) {
  .page-container {
    padding: $spacing-sm;

    .header-card {
      :deep(.el-card__body) {
        padding: 18px 18px;
      }

      .header-content {
        .drill-name {
          font-size: $font-size-xl;
        }

        // 指标条纵向堆叠为横向卡片块（标签:数值 单行）
        .metric-strip {
          flex-direction: column;
          align-items: stretch;
          gap: $spacing-sm;

          .metric-item {
            padding: 8px 14px;
            min-width: 0;
            flex-direction: row;
            align-items: center;
            justify-content: space-between;
            gap: $spacing-md;

            .metric-label {
              margin-bottom: 0;
            }
          }
        }
      }
    }

    .running-card {
      .running-grid {
        grid-template-columns: 1fr;
      }

      .step-card {
        .step-actions {
          grid-template-columns: 1fr;
          gap: 10px;

          :deep(.el-button) {
            width: 100%;
            min-width: 100%;
            height: 44px;
            font-size: 15px;
          }
        }
      }
    }
  }
}

// 进度条流光动画
@keyframes monitor-progress-shine {
  0% {
    transform: translateX(-180%);
  }

  60%,
  100% {
    transform: translateX(260%);
  }
}
</style>
