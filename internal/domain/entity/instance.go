package entity

import "time"

// DrillInstance 演练实例
type DrillInstance struct {
	ID            uint64     `gorm:"primaryKey;autoIncrement;column:id" json:"id"`
	TemplateID    uint64     `gorm:"type:bigint unsigned;not null;column:template_id;index:idx_template_id" json:"template_id"`
	Name          string     `gorm:"type:varchar(128);not null;column:name" json:"name"`
	Description   string     `gorm:"type:text;column:description" json:"description"`
	Status        string     `gorm:"type:varchar(32);not null;default:pending;column:status;index:idx_status" json:"status"`
	StartTime     *time.Time `gorm:"column:start_time" json:"start_time"`
	EndTime       *time.Time `gorm:"column:end_time" json:"end_time"`
	PlannedStart  *time.Time `gorm:"column:planned_start" json:"planned_start"`
	CurrentStepID *uint64    `gorm:"type:bigint unsigned;column:current_task_id" json:"current_step_id"`
	ProgressPct   int        `gorm:"type:int;not null;default:0;column:progress_pct" json:"progress_pct"`
	// 大屏广播：控制台实时开关与编辑，不绑定演练阶段
	BroadcastEnabled bool   `gorm:"type:tinyint(1);not null;default:0;column:broadcast_enabled" json:"broadcast_enabled"`
	BroadcastContent string `gorm:"type:varchar(512);not null;default:'';column:broadcast_content" json:"broadcast_content"`
	CreatedBy     uint64     `gorm:"type:bigint unsigned;not null;column:created_by" json:"created_by"`
	CreatedByName string     `gorm:"-" json:"created_by_name"`
	TemplateName  string     `gorm:"-" json:"template_name"`
	CreatedAt     time.Time  `gorm:"column:created_at;autoCreateTime;index:idx_created_at" json:"created_at"`
	UpdatedAt     time.Time  `gorm:"column:updated_at;autoUpdateTime" json:"updated_at"`

	Template DrillTemplate  `gorm:"foreignKey:TemplateID;references:ID" json:"template,omitempty"`
	Steps    []StepInstance `gorm:"foreignKey:DrillInstanceID" json:"steps,omitempty"`
}

func (DrillInstance) TableName() string {
	return "drill_instance"
}

// StepInstance 步骤实例
type StepInstance struct {
	ID                       uint64     `gorm:"primaryKey;autoIncrement;column:id" json:"id"`
	DrillInstanceID          uint64     `gorm:"type:bigint unsigned;not null;column:drill_instance_id;index:idx_drill_step" json:"drill_instance_id"`
	ParentStepID             *uint64    `gorm:"type:bigint unsigned;column:parent_step_id" json:"parent_step_id"`
	StepTemplateID           uint64     `gorm:"type:bigint unsigned;not null;column:template_step_id;index:idx_step_template_id" json:"step_template_id"`
	Name                     string     `gorm:"type:varchar(128);not null;column:name" json:"name"`
	Seq                      int        `gorm:"type:int;not null;column:seq" json:"seq"`
	Status                   string     `gorm:"type:varchar(32);not null;default:pending;column:status;index:idx_drill_step;index:idx_step_status" json:"status"`
	AssigneeIDs              string     `gorm:"type:json;not null;column:assignee_ids" json:"assignee_ids"`
	ActualOperator           *uint64    `gorm:"type:bigint unsigned;column:actual_operator" json:"actual_operator"`
	AssigneeNames            string     `gorm:"-" json:"assignee_names"`
	StartTime                *time.Time `gorm:"column:start_time" json:"start_time"`
	EndTime                  *time.Time `gorm:"column:end_time" json:"end_time"`
	TimeoutAt                *time.Time `gorm:"column:timeout_at" json:"timeout_at"`
	Remark                   string     `gorm:"type:text;column:remark" json:"remark"`
	IssueDesc                string     `gorm:"type:text;column:issue_desc" json:"issue_desc"`
	StepType                 string     `gorm:"type:varchar(32);column:step_type" json:"step_type"`
	TimeoutMinutes           int        `gorm:"type:int;default:120;column:timeout_minutes" json:"timeout_minutes"`
	DefaultAssigneeRole      string     `gorm:"type:varchar(64);column:default_assignee_role" json:"default_assignee_role"`
	ExecutorTeam             string     `gorm:"type:varchar(64);column:executor_team" json:"executor_team"`
	Phase                    string     `gorm:"type:varchar(64);column:phase" json:"phase"`
	PhaseStep                string     `gorm:"type:varchar(64);column:phase_step" json:"phase_step"`
	PreStepIDs               string     `gorm:"type:json;column:pre_step_ids" json:"pre_step_ids"`
	EstimatedDurationMinutes *int       `gorm:"column:estimated_duration_minutes" json:"estimated_duration_minutes"`
	EstimatedStartOffset     *int       `gorm:"column:estimated_start_offset" json:"estimated_start_offset"`
	JSONAttributes           string     `gorm:"type:json;column:action_params" json:"attributes"`
	CreatedAt                time.Time  `gorm:"column:created_at;autoCreateTime" json:"created_at"`

	DrillInstance DrillInstance      `gorm:"foreignKey:DrillInstanceID;references:ID" json:"drill_instance,omitempty"`
	Logs          []DrillInstanceLog `gorm:"foreignKey:StepInstanceID;constraint:OnDelete:CASCADE" json:"logs,omitempty"`
}

func (StepInstance) TableName() string {
	return "drill_instance_step"
}
