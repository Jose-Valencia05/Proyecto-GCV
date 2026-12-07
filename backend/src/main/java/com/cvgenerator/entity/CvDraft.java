package com.cvgenerator.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "tab_cv_draft")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class CvDraft {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "template_type")
    private String templateType;

    @Column(nullable = false)
    private String title;

    @Column(name = "header_name")
    private String headerName;

    @Column(name = "header_title")
    private String headerTitle;

    @Column(name = "header_email")
    private String headerEmail;

    @Column(name = "header_phone")
    private String headerPhone;

    @Column(name = "header_linkedin")
    private String headerLinkedin;

    @Column(name = "header_git_url")
    private String headerGitUrl;

    @Column(name = "header_location")
    private String headerLocation;

    @Column(name = "header_photo_url", length = 500)
    private String headerPhotoUrl;

    @Column(name = "include_photo", columnDefinition = "BOOLEAN DEFAULT TRUE")
    private Boolean includePhoto = true;

    @Column(name = "skill_groups", columnDefinition = "LONGTEXT")
    private String skillGroups;

    @ManyToMany
    @JoinTable(
        name = "tab_draft_skill",
        joinColumns = @JoinColumn(name = "cv_draft_id"),
        inverseJoinColumns = @JoinColumn(name = "skill_id")
    )
    private List<Skill> skills = new ArrayList<>();

    @ManyToMany
    @JoinTable(
        name = "tab_draft_employment",
        joinColumns = @JoinColumn(name = "cv_draft_id"),
        inverseJoinColumns = @JoinColumn(name = "employment_id")
    )
    private List<Employment> employments = new ArrayList<>();

    @ManyToMany
    @JoinTable(
        name = "tab_draft_academic",
        joinColumns = @JoinColumn(name = "cv_draft_id"),
        inverseJoinColumns = @JoinColumn(name = "academic_id")
    )
    private List<AcademicFormation> academicFormations = new ArrayList<>();

    @ManyToMany
    @JoinTable(
        name = "tab_draft_language",
        joinColumns = @JoinColumn(name = "cv_draft_id"),
        inverseJoinColumns = @JoinColumn(name = "language_id")
    )
    private List<Language> languages = new ArrayList<>();

    @ManyToMany
    @JoinTable(
        name = "tab_draft_certification",
        joinColumns = @JoinColumn(name = "cv_draft_id"),
        inverseJoinColumns = @JoinColumn(name = "certification_id")
    )
    private List<Certification> certifications = new ArrayList<>();

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}
