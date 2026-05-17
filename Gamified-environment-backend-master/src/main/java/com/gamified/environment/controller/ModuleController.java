package com.gamified.environment.controller;

import com.gamified.environment.entity.LearningModule;
import com.gamified.environment.repo.ModuleRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/modules")
public class ModuleController {

    private final ModuleRepository moduleRepository;

    public ModuleController(ModuleRepository moduleRepository) {
        this.moduleRepository = moduleRepository;
    }

    // ============================
    // GET ALL MODULES
    // ============================
    @GetMapping
    public ResponseEntity<List<LearningModule>> getAllModules() {
        return ResponseEntity.ok(moduleRepository.findAll());
    }

    // ============================
    // GET MODULE BY ID (FIXED)
    // ============================
    @GetMapping("/{id}")
    public ResponseEntity<?> getModuleById(@PathVariable Long id) {

        return moduleRepository.findById(id)
                .map(module -> ResponseEntity.ok((Object) module))
                .orElseGet(() -> ResponseEntity.badRequest().body("Module not found"));
    }

    // ============================
    // CREATE MODULE
    // ============================
    @PostMapping
    public ResponseEntity<?> createModule(@RequestBody LearningModule module) {
        moduleRepository.save(module);
        return ResponseEntity.ok("{\"message\": \"Module created\"}");
    }

    // ============================
    // UPDATE MODULE
    // ============================
    @PutMapping("/{id}")
    public ResponseEntity<?> updateModule(
            @PathVariable Long id,
            @RequestBody LearningModule module
    ) {

        return moduleRepository.findById(id)
                .map(existing -> {
                    existing.setTitle(module.getTitle());
                    existing.setDescription(module.getDescription());
                    existing.setDifficulty(module.getDifficulty());
                    existing.setOrderIndex(module.getOrderIndex());
                    moduleRepository.save(existing);
                    return ResponseEntity.ok("Module updated");
                })
                .orElseGet(() -> ResponseEntity.badRequest().body("Module not found"));
    }

    // ============================
    // DELETE MODULE
    // ============================
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteModule(@PathVariable Long id) {

        if (!moduleRepository.existsById(id)) {
            return ResponseEntity.badRequest().body("Module not found");
        }

        moduleRepository.deleteById(id);
        return ResponseEntity.ok("Module deleted");
    }
}
