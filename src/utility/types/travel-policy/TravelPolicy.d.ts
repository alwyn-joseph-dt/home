export interface RuleOption {
  MatchType: string;
  MatchValue: string;
}

export interface Rule {
  RuleDisplayOrder: number;
  RuleOperator: string;
  RuleOptions: RuleOption[];
  RuleDisplayName: string;
}

export interface PolicyConstraint {
  PolicyConstraintId: string;
  PolicyConstraintName: string;
  Name?: string;
  Rules: Rule[];
}

export interface ApplicabilityOptions {
  Id: string;
  Name: string;
}

export interface PolicyConstraintDto {
  __typename: string;
  Id: string;
  Name: string;
  Bucket: string;
}

export interface BucketPolicyGroupDto {
  __typename: string;
  Name: string;
  PolicyConstraints: PolicyConstraintDto[];
}

export interface Constraint {
  [key: string]: any;
}
