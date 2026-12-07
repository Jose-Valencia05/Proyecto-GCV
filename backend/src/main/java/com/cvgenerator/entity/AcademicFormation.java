package com.cvgenerator.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.EqualsAndHashCode;
import lombok.ToString;

@Entity
@Table(name = "tab_academic_formation")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class AcademicFormation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    @EqualsAndHashCode.Exclude
    @ToString.Exclude
    private User user;

    @Column(nullable = false)
    private String institution;

    @Column(nullable = false)
    private String degree;

    @Column(name = "start_month", length = 20)
    private String startMonth;

    @Column(name = "start_year", length = 4)
    private String startYear;

    @Column(name = "end_month", length = 20)
    private String endMonth;

    @Column(name = "end_year", length = 4)
    private String endYear;

    @Column(name = "study_status", length = 20)
    private String status;

    @Column(name = "include_in_cv", nullable = false)
    private boolean includeInCv = true;

    @Column(columnDefinition = "TEXT")
    private String note;

    @Column(columnDefinition = "TEXT")
    private String tags;
}
