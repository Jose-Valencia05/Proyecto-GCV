package com.cvgenerator.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.EqualsAndHashCode;
import lombok.ToString;

@Entity
@Table(name = "tab_employment")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Employment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    @EqualsAndHashCode.Exclude
    @ToString.Exclude
    private User user;

    @Column(nullable = false)
    private String company;

    @Column(nullable = false)
    private String role; 

    @Column(name = "start_month", length = 20)
    private String startMonth;

    @Column(name = "start_year", length = 4)
    private String startYear;

    @Column(name = "end_month", length = 20)
    private String endMonth;

    @Column(name = "end_year", length = 4)
    private String endYear;

    @Column(name = "is_current")
    private Boolean isCurrent;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(columnDefinition = "TEXT")
    private String tags;
}
